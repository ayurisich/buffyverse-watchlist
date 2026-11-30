import datetime
import os
import unittest

import pickup


class Pure(unittest.TestCase):
    def test_parse_cap(self):
        self.assertEqual(pickup.parse_cap(None), 1)
        self.assertEqual(pickup.parse_cap("abc"), 1)
        self.assertEqual(pickup.parse_cap("0"), 1)
        self.assertEqual(pickup.parse_cap(" 2 "), 2)
        self.assertEqual(pickup.parse_cap("9"), 3)

    def test_slugify(self):
        self.assertEqual(pickup.slugify("Add Buffy S1 episodes!"), "add-buffy-s1-episodes")
        self.assertEqual(pickup.slugify("!!!"), "issue")
        self.assertLessEqual(len(pickup.slugify("x" * 100)), 40)

    def test_render_prompt(self):
        self.assertEqual(pickup.render_prompt("#{{NUM}} {{TITLE}}", NUM=3, TITLE="t"), "#3 t")

    def test_prompt_template_placeholders_known(self):
        text = open(pickup.PROMPT_TEMPLATE).read()
        out = pickup.render_prompt(text, REPO="r", NUM=1, TITLE="t", SLUG="s", BRANCH="b",
                                   WORKTREE="w", REPO_PATH="p")
        self.assertNotIn("{{", out)


class Slots(unittest.TestCase):
    def test_dead_session_and_stuck_notify_once(self):
        sent = []
        pickup.notify = sent.append
        now = datetime.datetime.now(datetime.timezone.utc)
        old = (now - datetime.timedelta(hours=4)).isoformat()
        state = {"dev_since": {"7": old}, "sessions": {"7": 2 ** 22 + 12345}, "notified": []}
        pickup.check_slots(state, [{"number": 7}], now)
        pickup.check_slots(state, [{"number": 7}], now)
        self.assertEqual(len(sent), 2)  # one dead, one stuck, not repeated
        pickup.check_slots(state, [], now)  # issue left development -> state pruned
        self.assertEqual(state["notified"], [])

    def test_live_pid(self):
        self.assertTrue(pickup._alive(os.getpid()))


class SessionEnv(unittest.TestCase):
    class T:
        gh, git, claude = "/a/gh", "/b/git", "/c/claude"

    def test_token_and_path(self):
        import tempfile
        with tempfile.NamedTemporaryFile("w", delete=False) as fh:
            fh.write("tok123\n")
        os.environ["BUFFY_TOKEN_FILE"] = fh.name
        try:
            env = pickup.session_env(self.T)
            self.assertEqual(env["CLAUDE_CODE_OAUTH_TOKEN"], "tok123")
            for d in ("/a", "/b", "/c"):
                self.assertIn(d, env["PATH"].split(os.pathsep))
            node = pickup._node_dir()
            if node:
                self.assertIn(node, env["PATH"].split(os.pathsep))
        finally:
            del os.environ["BUFFY_TOKEN_FILE"]
            os.unlink(fh.name)

    def test_impeccable_quiet(self):
        env = pickup.session_env(self.T)
        self.assertEqual(env["IMPECCABLE_NO_TELEMETRY"], "1")
        self.assertEqual(env["IMPECCABLE_NO_UPDATE_CHECK"], "1")

    def test_no_token_file(self):
        os.environ["BUFFY_TOKEN_FILE"] = "/nonexistent/token"
        try:
            self.assertNotIn("CLAUDE_CODE_OAUTH_TOKEN",
                             {k for k in pickup.session_env(self.T) if k not in os.environ})
        finally:
            del os.environ["BUFFY_TOKEN_FILE"]


if __name__ == "__main__":
    unittest.main()
