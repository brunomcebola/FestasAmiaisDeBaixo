import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const releaseRequire = createRequire(path.resolve(".automated-release/package.json"));
const loadPlugin = name => import(releaseRequire.resolve(name));

// Each run releases one site, chosen by the RELEASE_SITE environment variable

const sites = ["main", "maintenance", "admin"];
const site = process.env.RELEASE_SITE;
const siteFolder = `src/${site}/`;
const changelogFile = `${siteFolder}CHANGELOG.md`;

// semantic-release reads every commit since the site's last tag, so keep only the commits that change the site's folder
const siteCommitsOnly = (name, step) => async (pluginConfig, context) => {
    const commits = context.commits.filter(({ hash }) =>
        execFileSync(
            "git",
            ["diff-tree", "--root", "--no-commit-id", "--name-only", "-r", hash, "--", siteFolder],
            { cwd: context.cwd, encoding: "utf8" }
        ).trim() !== ""
    );
    return (await loadPlugin(name))[step](pluginConfig, { ...context, commits });
};

// Define rules for commit types, release modifiers, and changelog modifiers

const rules = [
    { "type": "feat", "release": "minor", "changelog": true },
    { "type": "docs", "release": "minor", "changelog": true },
    { "type": "fix", "release": "patch", "changelog": true },
    { "type": "refactor", "release": "patch", "changelog": true },
    { "type": "perf", "release": "patch", "changelog": true },
    { "type": "revert", "release": "patch", "changelog": true },
    { "type": "test", "release": false, "changelog": false },
    { "type": "chore", "release": false, "changelog": false },
    { "type": "ci", "release": false, "changelog": false },
    { "type": "style", "release": false, "changelog": false },
    { "releaseModifier": "\\!", "release": "major" },
    { "releaseModifier": "\\^", "release": "minor" },
    { "releaseModifier": "\\~", "release": "patch" },
    { "releaseModifier": "\\*", "release": false },
    { "changelogModifier": "\\+", "changelog": true },
    { "changelogModifier": "\\-", "changelog": false }
]

const typeRules = rules.filter(
    ({ type }) =>
        type !== undefined
);

const releaseModifierRules = rules.filter(
    ({ releaseModifier }) =>
        releaseModifier !== undefined
);

const changelogModifierRules = rules.filter(
    ({ changelogModifier }) =>
        changelogModifier !== undefined
);

// Define functions to format release notes and changelog entries based on commit types and modifiers

const formatReleaseNotes = notes => {
    if (typeof notes !== "string" || !notes.trim()) {
        return "";
    }

    const releaseNotes = notes
        .replace(/\r\n?/g, "\n")
        .trim()
        .replace(/^##[ \t]+\[?v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?(?:\]\([^\n]*\))?[^\n]*(?:\n|$)(?:[ \t]*\n)*/, "")
        .trim();
    if (!releaseNotes) {
        return "";
    }

    const commitBlocks = releaseNotes
        .split(/(?=^\*\*<ins>\[[^\]\n]+\][ \t])/m)
        .map(block => block.trim())
        .filter(Boolean);

    return commitBlocks
        .map(block => {
            const lines = block.split("\n");
            while (lines.length > 1 && !lines[1].trim()) {
                lines.splice(1, 1);
            }
            return lines.map(line => `>${line}`).join("\n");
        })
        .join("\n\n");
};

const formatChangelog = commit => {
    if (commit.type === "chore" && /^Release [a-z]+-v\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(commit.subject || "")) {
        return undefined;
    }

    const typeEntry = typeRules.find(({ type }) => type === commit.type);
    if (!typeEntry) {
        return undefined;
    }

    const releaseEntry = releaseModifierRules.find(({ releaseModifier }) => releaseModifier.replace("\\", "") === commit.releaseModifier);
    const changelogEntry = changelogModifierRules.find(({ changelogModifier }) => changelogModifier.replace("\\", "") === commit.changelogModifier);

    if (!(changelogEntry?.changelog ?? (releaseEntry?.release ? true : typeEntry.changelog))) {
        return undefined;
    }

    return {
        ...commit,
        type: "Modifications",
        shortHash: commit.hash.slice(0, 8)
    };
}

// Export the formatting functions for use in semantic-release plugins

const headerPatternTypes = typeRules.map(({ type }) => type).join("|");
const headerPatternReleaseModifiers = releaseModifierRules.map(({ releaseModifier }) => releaseModifier).join("");
const headerPatternChangelogModifiers = changelogModifierRules.map(({ changelogModifier }) => changelogModifier).join("");

export const headerPattern = `^\\[(${headerPatternTypes})([${headerPatternReleaseModifiers}]?)([${headerPatternChangelogModifiers}]?)\\]\\s+(.+)$`;

const parserOpts = {
    headerPattern,
    "headerCorrespondence": [
        "type",
        "releaseModifier",
        "changelogModifier",
        "subject"
    ],
    "noteKeywords": null,
    "breakingHeaderPattern": null,
    "revertPattern": null
};

export default {
    "branches": ["main"],
    "tagFormat": `${site}-v\${version}`,
    "plugins": [
        [
            { "analyzeCommits": siteCommitsOnly("@semantic-release/commit-analyzer", "analyzeCommits") },
            {
                "preset": "conventionalcommits",
                "parserOpts": parserOpts,
                "releaseRules": [
                    { "release": false },
                    ...typeRules.map(({ type, release }) => ({ type, releaseModifier: null, release })),
                    ...releaseModifierRules
                ]
            }
        ],
        [
            { "generateNotes": siteCommitsOnly("@semantic-release/release-notes-generator", "generateNotes") },
            {
                "preset": "conventionalcommits",
                "parserOpts": parserOpts,
                writerOpts: {
                    commitsSort: false,
                    groupBy: false,
                    transform: formatChangelog,
                    commitPartial: "**<ins>{{header}} ([**{{shortHash}}**]({{@root.host}}/{{@root.owner}}/{{@root.repository}}/commit/{{hash}})):</ins>**\n\n{{#if body}}{{{body}}}\n{{/if}}\n\n"
                }
            }
        ],
        [
            "@semantic-release/changelog",
            {
                "changelogFile": changelogFile,
                "changelogTitle": "# Changelog\n\nThis file contains a curated list of notable changes for each version of the project."
            }
        ],
        [
            "@semantic-release/git",
            {
                "assets": [changelogFile],
                "message": "[chore] Release ${nextRelease.gitTag}"
            }
        ],
        {
            "verifyConditions": async (pluginConfig, context) => {
                if (!sites.includes(site)) {
                    throw new Error(`Set RELEASE_SITE to one of: ${sites.join(", ")}.`);
                }
                return (await loadPlugin("@semantic-release/github")).verifyConditions(pluginConfig, context);
            },
            "publish": async (pluginConfig, context) =>
                (await loadPlugin("@semantic-release/github")).publish(pluginConfig, {
                    ...context,
                    nextRelease: {
                        ...context.nextRelease,
                        notes: formatReleaseNotes(context.nextRelease.notes)
                    }
                }),
            "success": async (_pluginConfig, { env, nextRelease }) => {
                if (env.GITHUB_OUTPUT) {
                    appendFileSync(env.GITHUB_OUTPUT, `tag=${nextRelease.gitTag}\n`);
                }
            }
        }
    ]
};
