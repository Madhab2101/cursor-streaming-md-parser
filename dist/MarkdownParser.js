"use strict";
/* ============================================================
   Streaming Markdown Parser
   - Optimistic parsing
   - Character-level state machine
   - Incremental DOM updates (copy-safe)
   ============================================================ */
const blogpostMarkdown = `# control

*humans should focus on bigger problems*

## Setup

\`\`\`bash
git clone git@github.com:anysphere/control
\`\`\`

\`\`\`bash
./init.sh
\`\`\`

## Folder structure

**The most important folders are:**

1. \`vscode\`: this is our fork of vscode, as a submodule.
2. \`milvus\`: this is where our Rust server code lives.
3. \`schema\`: this is our Protobuf definitions for communication between the client and the server.

Each of the above folders should contain fairly comprehensive README files; please read them. If something is missing, or not working, please add it to the README!

Some less important folders:

1. \`release\`: this is a collection of scripts and guides for releasing various things.
2. \`infra\`: infrastructure definitions for the on-prem deployment.
3. \`third_party\`: where we keep our vendored third party dependencies.

## Miscellaneous things that may or may not be useful

##### Where to find rust-proto definitions

They are in a file called \`aiserver.v1.rs\`. It might not be clear where that file is. Run \`rg --files --no-ignore bazel-out | rg aiserver.v1.rs\` to find the file.

## Releasing

Within \`vscode/\`:

- Bump the version
- Then:

\`\`\`
git checkout build-todesktop
git merge main
git push origin build-todesktop
\`\`\`

- Wait for 14 minutes for gulp and ~30 minutes for todesktop
- Go to todesktop.com, test the build locally and hit release
`;
let currentContainer = null;
/* ============================================================
   Streaming setup (DO NOT EDIT)
   ============================================================ */
function runStream() {
    currentContainer = document.getElementById('markdownContainer');
    const tokens = [];
    let remainingMarkdown = blogpostMarkdown;
    while (remainingMarkdown.length > 0) {
        const tokenLength = Math.floor(Math.random() * 18) + 2;
        tokens.push(remainingMarkdown.slice(0, tokenLength));
        remainingMarkdown = remainingMarkdown.slice(tokenLength);
    }
    const interval = setInterval(() => {
        const token = tokens.shift();
        if (token) {
            addToken(token);
        }
        else {
            clearInterval(interval);
        }
    }, 20);
}
let state = 'TEXT';
let backtickBuffer = 0;
let activeNode = null;
/* ============================================================
   CORE STREAMING PARSER
   ============================================================ */
function addToken(token) {
    if (!currentContainer)
        return;
    for (let i = 0; i < token.length; i++) {
        const ch = token[i];
        if (ch === '`') {
            backtickBuffer++;
            // Resolve when sequence ends
            if (token[i + 1] !== '`') {
                resolveBackticks();
            }
            continue;
        }
        if (backtickBuffer > 0) {
            resolveBackticks();
        }
        appendChar(ch);
    }
}
/* ============================================================
   HELPERS
   ============================================================ */
function resolveBackticks() {
    // Handle code blocks first
    while (backtickBuffer >= 3) {
        toggleCodeBlock();
        backtickBuffer -= 3;
    }
    // Handle inline code
    if (backtickBuffer === 1) {
        toggleInlineCode();
        backtickBuffer = 0;
    }
    // Any leftover backticks are literal
    while (backtickBuffer > 0) {
        appendChar('`');
        backtickBuffer--;
    }
}
function toggleInlineCode() {
    if (state === 'INLINE_CODE') {
        state = 'TEXT';
        activeNode = null;
        return;
    }
    if (state === 'TEXT') {
        const span = document.createElement('span');
        span.style.fontFamily = 'monospace';
        span.style.background = '#f4f4f4';
        span.style.border = '1px solid #ddd';
        span.style.borderRadius = '4px';
        span.style.padding = '2px 5px';
        span.style.margin = '0 1px';
        currentContainer.appendChild(span);
        activeNode = span;
        state = 'INLINE_CODE';
    }
}
function toggleCodeBlock() {
    if (state === 'CODE_BLOCK') {
        state = 'TEXT';
        activeNode = null;
        return;
    }
    const pre = document.createElement('pre');
    pre.style.background = '#0d1117';
    pre.style.color = '#c9d1d9';
    pre.style.padding = '12px';
    pre.style.borderRadius = '8px';
    pre.style.margin = '10px 0';
    pre.style.fontFamily = 'monospace';
    pre.style.whiteSpace = 'pre-wrap';
    currentContainer.appendChild(pre);
    activeNode = pre;
    state = 'CODE_BLOCK';
}
function appendChar(ch) {
    const target = activeNode !== null && activeNode !== void 0 ? activeNode : currentContainer;
    target.appendChild(document.createTextNode(ch));
}
/* ============================================================
   Kick off streaming
   ============================================================ */
runStream();
//# sourceMappingURL=MarkdownParser.js.map