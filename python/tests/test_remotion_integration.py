"""Tests d'intégration du moteur Remotion Pro & Motion Design dans Motivy Studio."""
from __future__ import annotations

import json
import sys
import tempfile
import unittest
from pathlib import Path

PYTHON_DIR = Path(__file__).resolve().parents[1]
if str(PYTHON_DIR) not in sys.path:
    sys.path.insert(0, str(PYTHON_DIR))

import motivy_mcp
from motivy_local import brancher_ia, remotion_engine, server, workspace


class RemotionIntegrationTests(unittest.TestCase):
    def test_remotion_info_and_sfx(self) -> None:
        info = workspace.remotion_info()
        self.assertTrue(info["installed"])
        for comp in ("MotionLiquid30", "MotionOcean30", "MotionEditorial", "MotionOsint", "MotionOsint16x9", "MotionDoc", "MotionDesign"):
            self.assertIn(comp, info["compositions"])
        for eff in ("drapeau", "flash", "mur", "pilules", "duo", "balayage", "badgeVerre", "recherche", "dates", "contact", "ecran"):
            self.assertIn(eff, info["effects"])
        self.assertGreaterEqual(info["sfx_count"], 24)
        local_sfx = workspace.list_local_sfx()
        names = {s["name"] for s in local_sfx}
        self.assertIn("woosh.wav", names)
        self.assertIn("cinema-braam.wav", names)
        self.assertIn("laser-strike.wav", names)

    def test_remotion_project_lifecycle(self) -> None:
        slug = "test-remotion-integration"
        with tempfile.TemporaryDirectory() as tmp:
            fake_vid = Path(tmp) / "rush.mp4"
            fake_vid.write_bytes(b"fake")
            try:
                proj = workspace.create_video_project(
                    name="Test Remotion Integration",
                    video_paths=[str(fake_vid)],
                    fmt="16:9",
                    look="moody",
                    script="Test script OSINT Gabon.",
                    slug=slug,
                    style_mode="remotion",
                )
                self.assertEqual(proj["style_mode"], "remotion")
                self.assertEqual(proj["format"], "16:9")
                self.assertEqual(proj["look"], "moody")
                self.assertIn("preparer", proj["steps"])
                self.assertIn("rendu", proj["steps"])

                updated = workspace.update_video_config(slug, {"script": "Script mis à jour"})
                self.assertEqual(updated["script"], "Script mis à jour")

                tr = workspace.get_transcript(slug)
                self.assertEqual(tr["slug"], slug)
                self.assertEqual(tr["script"], "Script mis à jour")
            finally:
                try:
                    workspace.delete_project(slug)
                except FileNotFoundError:
                    pass

    def test_mcp_tools_and_fastapi_routes(self) -> None:
        resp = motivy_mcp.handle_message({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
        names = {t["name"] for t in resp["result"]["tools"]}
        for expected in (
            "motivy_remotion_info",
            "motivy_remotion_style",
            "motivy_remotion_storyboard",
            "motivy_remotion_motion_render",
        ):
            self.assertIn(expected, names)

        routes = {r.path for r in server.app.routes}
        for path in (
            "/api/desktop/remotion/info",
            "/api/desktop/remotion/style",
            "/api/desktop/remotion/motion-render",
            "/api/desktop/projects/{slug}/storyboard",
            "/api/desktop/designs",
            "/api/desktop/designs/apply",
            "/api/desktop/brolls",
            "/api/desktop/flags",
            "/api/desktop/motion/create",
        ):
            self.assertIn(path, routes)

    def test_brancher_ia_includes_motivy_remotion_skill(self) -> None:
        dry = brancher_ia.brancher(essai=True)
        self.assertTrue(any("motivy-remotion" in line for line in dry))
        self.assertTrue(any(".gemini\\config\\skills\\motivy-remotion" in line or ".gemini/config/skills/motivy-remotion" in line for line in dry))


if __name__ == "__main__":
    unittest.main()
