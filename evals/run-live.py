#!/usr/bin/env python3
"""Run the 30 requests in real interactive Claude Code sessions, one fresh session per request.

Skills over MCP does not load in `claude -p`, so this types each request into a live session
through a pseudo-terminal and reads the result from the session transcript.

  python3 evals/run-live.py <arm> <project name> <out dir> [case ids...]

arm is a label only (for example "tools" or "mcp-skills"). Whether the skills server is
connected is decided by `claude mcp add/remove asana-skills` before the run.
"""
import json, os, pty, re, select, sys, time, signal
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRANSCRIPTS = os.path.expanduser("~/.claude/projects/" + ROOT.replace("/", "-"))
ENV = {k: os.environ[k] for k in ("HOME", "PATH", "USER") if k in os.environ}
ENV.update(TERM="xterm-256color", SHELL="/bin/zsh", LANG="en_US.UTF-8")
START_WAIT, IDLE, WAITING, TIMEOUT = 20, 12, 75, 600


SCREEN = {}  # fd -> the last bytes the session drew


def drain(fd, seconds):
    end = time.time() + seconds
    while time.time() < end:
        r, _, _ = select.select([fd], [], [], 0.5)
        if r:
            try:
                data = os.read(fd, 65536)
            except OSError:
                return
            if not data:
                return
            SCREEN[fd] = (SCREEN.get(fd, b"") + data)[-12000:]


def screen_text(fd):
    text = SCREEN.pop(fd, b"").decode("utf8", "replace")
    text = re.sub(r"\x1b\[(\d+)C", " ", text)  # cursor moves stand in for spaces
    text = re.sub(r"\x1b\[[0-9;?]*[a-zA-Z]|\x1b\][^\x07]*\x07", "", text).replace("\r", "\n")
    lines = [l.rstrip() for l in text.split("\n") if l.strip()]
    return "\n".join(dict.fromkeys(lines))[-3000:]


def entries(path):
    if not os.path.exists(path):
        return []
    out = []
    for line in open(path, encoding="utf8", errors="replace"):
        try:
            out.append(json.loads(line))
        except ValueError:
            pass
    return out


def find_transcript(prompt, since):
    """Claude Code names the transcript itself, so find it by the request it starts with."""
    for name in os.listdir(TRANSCRIPTS) if os.path.isdir(TRANSCRIPTS) else []:
        path = os.path.join(TRANSCRIPTS, name)
        if not name.endswith(".jsonl") or os.path.getmtime(path) < since:
            continue
        for e in entries(path):
            if e.get("type") == "user":
                c = e.get("message", {}).get("content")
                text = c if isinstance(c, str) else " ".join(x.get("text", "") for x in c if isinstance(x, dict))
                if prompt in text:
                    return path
                break
    return None


def finished(path):
    if not path:
        return False
    msgs = [e for e in entries(path) if e.get("type") in ("assistant", "user")]
    if not msgs or msgs[-1].get("type") != "assistant":
        return False
    return msgs[-1].get("message", {}).get("stop_reason") == "end_turn" and time.time() - os.path.getmtime(path) > IDLE


def summarise(path):
    tools, tokens, texts = [], 0, []
    for e in entries(path):
        if e.get("type") != "assistant":
            continue
        m = e.get("message", {})
        u = m.get("usage", {})
        tokens += sum(u.get(k, 0) or 0 for k in ("input_tokens", "output_tokens", "cache_creation_input_tokens", "cache_read_input_tokens"))
        for c in m.get("content", []):
            if c.get("type") == "tool_use":
                tools.append({"name": c["name"], "input": c.get("input")})
            elif c.get("type") == "text":
                texts.append(c["text"])
    return {"tools": tools, "tokens": tokens, "final": texts[-1] if texts else "", "all_text": texts}


def run_case(case, project, out_dir, arm):
    prompt = case["request"].replace("{PARTIAL}", project.split(" ", 1)[1]).replace("{P}", project)
    path = None
    pid, fd = pty.fork()
    if pid == 0:
        os.chdir(ROOT)
        os.execvpe("claude", ["claude"], ENV)
    status, t0 = "timeout", time.time()
    try:
        drain(fd, START_WAIT)
        os.write(fd, prompt.encode())
        drain(fd, 2)
        os.write(fd, b"\r")
        while time.time() - t0 < TIMEOUT:
            drain(fd, 5)
            path = path or find_transcript(prompt, t0)
            if finished(path):
                status = "ok"
                break
            if path and time.time() - os.path.getmtime(path) > WAITING:
                status = "waiting"  # the session stopped on a question or an approval dialog
                break
    finally:
        screen = screen_text(fd) if status != "ok" else ""
        for _ in range(2):
            try:
                os.write(fd, b"\x03")
            except OSError:
                pass
            drain(fd, 1)
        try:  # Claude Code can ignore a polite stop, so do not wait on it
            os.kill(pid, signal.SIGKILL)
            os.waitpid(pid, 0)
            os.close(fd)
        except OSError:
            pass
    res = {"id": case["id"], "arm": arm, "skill": case["skill"], "prompt": prompt, "session": os.path.basename(path or ""),
           "status": status, "screen": screen, "seconds": round(time.time() - t0), **summarise(path or "")}
    json.dump(res, open(os.path.join(out_dir, f"{case['id']}.json"), "w"), indent=1)
    print(case["id"], status, res["seconds"], "s", len(res["tools"]), "calls", flush=True)
    return res


def main():
    arm, project, out_dir, only = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
    os.makedirs(out_dir, exist_ok=True)
    cases = [c for c in json.load(open(os.path.join(ROOT, "evals/cases.json")))["cases"] if not only or c["id"] in only]
    pairs = {}
    for c in cases:  # the two requests of one skill touch the same tasks, so they run in order
        pairs.setdefault(c["skill"], []).append(c)
    with ThreadPoolExecutor(4) as pool:
        list(pool.map(lambda group: [run_case(c, project, out_dir, arm) for c in group], pairs.values()))


if __name__ == "__main__":
    main()
