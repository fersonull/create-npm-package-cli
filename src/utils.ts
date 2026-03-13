import * as readline from "readline";

export const log = {
  error: (message: string) => {
    console.log("\x1b[31m%s\x1b[0m", `\nError: ${message}`);
  },
  success: (message: string) => {
    console.log("\x1b[32m%s\x1b[0m", `\n${message}`);
  },
  info: (message: string) => {
    console.log("\x1b[36m%s\x1b[0m", `\n${message}`);
  },
};

export const promptConfirm = (question: string): Promise<boolean> => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    const ask = () => {
      rl.question(`${question} (Y/n) → `, (answer) => {
        const normalized = answer.trim().toLowerCase() || "y";

        if (["y", "yes"].includes(normalized)) {
          rl.close();
          resolve(true);
        } else {
          rl.close();
          resolve(false);
        }
      });
    };

    ask();
  });
};

export const promptArgs = (question: string): Promise<string> => {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    const ask = () => {
      rl.question(`${question} → `, (answer) => {
        if (answer.trim().length > 0) {
          rl.close();
          resolve(answer);
        } else {
          rl.close();
          resolve("too-lazy-to-name");
        }
      });
    };

    ask();
  });
};
