import { beforeEach, describe, expect, it } from "vitest";

import { createTailwindContext } from "better-tailwindcss:tailwindcss/context.async.v4.js";
import { createTestContext } from "better-tailwindcss:tests/utils/context.js";
import { css } from "better-tailwindcss:tests/utils/template.js";
import { createTestFile, resetTestingDirectory } from "better-tailwindcss:tests/utils/tmp.js";
import { getTailwindCSSVersion } from "better-tailwindcss:tests/utils/version";
import { clearCache } from "better-tailwindcss:utils/cache.js";
import { async } from "better-tailwindcss:utils/context.js";


describe("canonicalizeCandidates order sensitivity", () => {
  beforeEach(() => {
    resetTestingDirectory();
    clearCache();
    createTestFile("styles.css", css`@import "tailwindcss";`);
  });

  it.runIf(getTailwindCSSVersion().major >= 4)("should not change canonicalization based on prior calls", async () => {
    const ctx = createTestContext();
    ctx.options = {
      ...ctx.options,
      entryPoint: "styles.css"
    };

    const tailwindContext = await createTailwindContext(async(ctx));
    const options = {
      collapse: true,
      logicalToPhysical: true,
      rem: 16
    };

    const callA = ["mb-4", "text-4xl"];
    const callB = ["text-red-500", "mb-4"];
    const target = ["text-red-500", "h-4", "w-4"];

    expect(tailwindContext.canonicalizeCandidates(target, options)).toEqual(["text-red-500", "size-4"]);

    tailwindContext.canonicalizeCandidates(callA, options);
    tailwindContext.canonicalizeCandidates(callB, options);

    expect(tailwindContext.canonicalizeCandidates(target, options)).toEqual(["text-red-500", "size-4"]);
  });
});
