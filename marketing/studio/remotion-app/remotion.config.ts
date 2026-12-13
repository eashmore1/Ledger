/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { Config } from "@remotion/cli/config";
import fs from "fs";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// WebGL without a GPU: SwiftShader through ANGLE renders Three.js reliably headless.
Config.setChromiumOpenGlRenderer("swangle");

// Remotion normally downloads its own headless browser from remotion.media.
// Where that host is blocked (sandboxed cloud sessions), use the preinstalled one.
const SHELL_DIR = "/opt/pw-browsers";
const LOCAL_SHELL = fs.existsSync(SHELL_DIR)
  ? fs.readdirSync(SHELL_DIR)
      .filter((d) => d.startsWith("chromium_headless_shell-"))
      .sort()
      .reverse()
      .map((d) => `${SHELL_DIR}/${d}/chrome-headless-shell-linux64/chrome-headless-shell`)
      .find((p) => fs.existsSync(p))
  : undefined;
if (LOCAL_SHELL) Config.setBrowserExecutable(LOCAL_SHELL);
