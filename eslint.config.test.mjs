// @vitest-environment node
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";

const eslint = new ESLint();
const filePath = "src/app/lint-compatibility-fixture.tsx";

describe("Next.js lint plugin compatibility", () => {
  it("accepts a valid component", async () => {
    const [result] = await eslint.lintText(
      "export default function Card() { return <span>OK</span>; }",
      { filePath },
    );

    expect(result.messages).toEqual([]);
  });

  it.each([
    {
      name: "React list keys",
      code: 'export default function List() { return <ul>{["a"].map((value) => <li>{value}</li>)}</ul>; }',
      rules: ["react/jsx-key"],
    },
    {
      name: "accessibility checks",
      code: `export default function Accessibility() {
        return <>
          <img src="/image.png" />
          <div aria-invalidname="yes" />
          <div aria-hidden="not-a-boolean" />
          <meta aria-label="bad" />
          <div role="checkbox" />
          <div role="button" aria-checked="true" />
        </>;
      }`,
      rules: [
        "jsx-a11y/alt-text",
        "jsx-a11y/aria-props",
        "jsx-a11y/aria-proptypes",
        "jsx-a11y/aria-unsupported-elements",
        "jsx-a11y/role-has-required-aria-props",
        "jsx-a11y/role-supports-aria-props",
      ],
    },
    {
      name: "import checks",
      code: "export default { value: 1 };",
      rules: ["import/no-anonymous-default-export"],
    },
  ])("preserves $name", async ({ code, rules }) => {
    const [result] = await eslint.lintText(code, { filePath });

    expect(result.fatalErrorCount).toBe(0);
    expect(result.messages.map(({ ruleId }) => ruleId)).toEqual(
      expect.arrayContaining(rules),
    );
  });
});
