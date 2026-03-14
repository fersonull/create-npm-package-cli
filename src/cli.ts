#!/usr/bin/env node

import { spawnSync } from "child_process";
import { mkdirSync, existsSync, writeFileSync, rmSync } from "fs";
import { log, promptArgs, promptConfirm } from "./utils";
import path from "path";

async function main() {
  credit();

  const args: string[] = process.argv.slice(2);
  let projectName: string = args[0];
  const isWindows = process.platform === "win32";

  if (!projectName) {
    projectName = await promptArgs("Enter project name");
  }

  if (!/^[a-zA-Z0-9-_]+$/.test(projectName)) {
    log.error(
      "Invalid project name. Use only alphanumeric characters, dashes, and underscores.",
    );
    process.exit(1);
  }

  const projectPath: string = path.resolve(process.cwd(), projectName);
  const srcPath = path.join(projectPath, "src");

  if (existsSync(projectPath)) {
    log.error("Package with the same name already exists.");
    process.exit(1);
  }

  try {
    mkdirSync(projectPath);
    mkdirSync(srcPath);

    const initGit = spawnSync("git", ["init"], {
      cwd: projectPath,
      encoding: "utf-8",
    });

    if (initGit.error || initGit.status !== 0) {
      throw new Error(initGit.error?.message);
    }

    const packageJsonContent = {
      name: projectName,
      description: "This developer is lazy to add a description",
      keywords: [],
      author: "",
      version: "1.0.0",
      type: "module",
      main: "./dist/index.cjs",
      module: "./dist/index.js",
      types: "./dist/index.d.ts",
      exports: {
        ".": {
          types: "./dist/index.d.ts",
          import: "./dist/index.js",
          require: "./dist/index.cjs",
        },
      },
      scripts: {
        test: "vitest run",
        "test:watch": "vitest",
        build: "tsup src/index.ts --format cjs,esm --dts --clean",
        dev: "tsup src/index.ts --format cjs,esm --watch --dts",
      },
      files: ["dist", "README.md", "LICENCE"],
      devDependencies: {
        tsup: "^8.5.1",
        typescript: "^5.9.3",
        vitest: "^4.0.18",
      },
    };

    const tsconfigContent = {
      compilerOptions: {
        target: "ESNext",
        module: "NodeNext",
        moduleResolution: "NodeNext",
        declaration: true,
        strict: true,
        outDir: "dist",
      },
    };

    const gitIgnoreContent = [
      "# Dependencies",
      "node_modules/",
      ".pnpm-store/",
      "",
      "# Build",
      "dist/",
      "build/",
      "",
      "# Environment and Secrets",
      ".env",
      ".env.local",
      ".env.*.local",
      "",
      "# Logs",
      "npm-debug.log*",
      "yarn-debug.log*",
      "yarn-error.log*",
      "",
      "# System Files",
      ".DS_Store",
      "Thumbs.db",
      "",
      "# IDEs",
      ".vscode/",
      ".idea/",
      "*.swp",
    ].join("\n");

    console.log(gitIgnoreContent);

    writeFileSync(
      path.join(projectPath, "package.json"),
      JSON.stringify(packageJsonContent, null, 2),
      { mode: 0o644 },
    );

    writeFileSync(
      path.join(projectPath, "tsconfig.json"),
      JSON.stringify(tsconfigContent, null, 2),
      { mode: 0o644 },
    );

    writeFileSync(path.join(projectPath, ".gitignore"), gitIgnoreContent, {
      mode: 0o644,
    });

    writeFileSync(path.join(srcPath, "index.ts"), ``, { mode: 0o644 });

    log.success(initGit.stdout);

    const shouldInstall = await promptConfirm(
      'Would you like to run "npm install" now?',
    );

    const npmCmd = isWindows ? "npm.cmd" : "npm";

    if (shouldInstall) {
      const npmInstall = spawnSync(npmCmd, ["install"], {
        cwd: projectPath,
        stdio: "inherit",
        shell: isWindows,
      });

      if (npmInstall.status !== 0 || npmInstall.error) {
        log.error(
          "Dependency installation failed. You can manually install it later.",
        );
      } else {
        log.success("Dependencies installed successfully.");
      }
    }

    log.info(`Project created at ${projectPath}`);

    console.log("\nNext steps:");
    console.log(`  cd ${projectName}`);
    console.log("  npm run dev\n");
  } catch (error) {
    log.error(error instanceof Error ? error.message : String(error));

    if (existsSync(projectPath)) {
      rmSync(projectPath, { recursive: true, force: true });
    }

    process.exit(1);
  }
}

function credit() {
  process.stdout.write("\x1Bc");

  log.info(`
                   
 _____ _____ _____ 
│   │ │  _  │     │   by: https://github.com/fersonull
│ │ │ │   __│ │ │ │
│_│___│__│  │_│_│_│
                                                
`);
}

main();
