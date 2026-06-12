import type { ActionResult } from './types';

/** Offline cheat sheets, searchable by tool + plain-English description. */

type Entry = [command: string, description: string];

const SHEETS: Record<string, Entry[]> = {
  git: [
    ['git reset --soft HEAD~1', 'undo last commit, keep changes staged'],
    ['git reset --hard HEAD~1', 'undo last commit, discard changes'],
    ['git commit --amend --no-edit', 'add staged changes to last commit'],
    ['git checkout -- <file>', 'discard changes in a file'],
    ['git restore --staged <file>', 'unstage a file'],
    ['git stash', 'stash uncommitted changes'],
    ['git stash pop', 'restore stashed changes'],
    ['git log --oneline --graph --all', 'pretty history graph of all branches'],
    ['git branch -d <branch>', 'delete a local branch'],
    ['git push origin --delete <branch>', 'delete a remote branch'],
    ['git rebase -i HEAD~3', 'interactively edit or squash last 3 commits'],
    ['git cherry-pick <sha>', 'apply one commit onto current branch'],
    ['git revert <sha>', 'undo a commit with a new commit'],
    ['git reflog', 'find lost commits and branches'],
    ['git diff --staged', 'show staged changes'],
    ['git blame <file>', 'who changed each line'],
    ['git bisect start', 'binary search for the commit that broke things'],
    ['git remote -v', 'list remotes'],
    ['git fetch --prune', 'remove stale remote-tracking branches'],
    ['git clean -fd', 'delete untracked files and directories'],
    ['git tag v1.0.0 && git push --tags', 'create and push a tag'],
    ['git switch -c <branch>', 'create and switch to a new branch'],
    ['git rebase origin/main', 'rebase current branch onto main'],
    ['git config --global alias.lg "log --oneline --graph"', 'create a git alias'],
  ],
  docker: [
    ['docker ps -a', 'list all containers including stopped'],
    ['docker rm $(docker ps -aq)', 'remove all containers'],
    ['docker rmi $(docker images -q)', 'remove all images'],
    ['docker system prune -af', 'remove all unused containers, images, networks'],
    ['docker logs -f <container>', 'follow container logs'],
    ['docker exec -it <container> sh', 'shell into a running container'],
    ['docker build -t name:tag .', 'build an image from a Dockerfile'],
    ['docker run -d -p 8080:80 <image>', 'run detached with a port mapping'],
    ['docker compose up -d', 'start services in the background'],
    ['docker compose down -v', 'stop services and remove volumes'],
    ['docker inspect <container>', 'full container details as JSON'],
    ['docker stats', 'live resource usage of containers'],
    ['docker cp <container>:/path ./local', 'copy files out of a container'],
  ],
  vim: [
    [':wq', 'save and quit'],
    [':q!', 'quit without saving'],
    ['dd', 'delete current line'],
    ['yy then p', 'copy line, paste below'],
    ['u / ctrl+r', 'undo / redo'],
    ['gg / G', 'go to top / bottom of file'],
    ['/{pattern}', 'search forward, n for next match'],
    [':%s/old/new/g', 'replace all occurrences in file'],
    ['ciw', 'change inner word'],
    ['v / V / ctrl+v', 'visual select: char / line / block'],
    ['>> / <<', 'indent / outdent line'],
    [':set number', 'show line numbers'],
    ['zz', 'center cursor line on screen'],
  ],
  tmux: [
    ['tmux new -s name', 'new named session'],
    ['tmux attach -t name', 'attach to a session'],
    ['ctrl+b d', 'detach from session'],
    ['ctrl+b %', 'split pane vertically'],
    ['ctrl+b "', 'split pane horizontally'],
    ['ctrl+b arrow', 'move between panes'],
    ['ctrl+b c', 'new window'],
    ['ctrl+b ,', 'rename window'],
    ['tmux ls', 'list sessions'],
    ['tmux kill-session -t name', 'kill a session'],
  ],
  bash: [
    ['ctrl+r', 'reverse search command history'],
    ['!!', 'repeat last command'],
    ['sudo !!', 'repeat last command with sudo'],
    ['cd -', 'go to previous directory'],
    ['command > out.txt 2>&1', 'redirect stdout and stderr to a file'],
    ['find . -name "*.log" -delete', 'find and delete files by pattern'],
    ['grep -rn "text" .', 'search recursively with line numbers'],
    ['tail -f file.log', 'follow a log file'],
    ['du -sh * | sort -h', 'directory sizes, sorted'],
    ['xargs -I {} cmd {}', 'run a command per input line'],
    ['kill -9 $(lsof -ti:3000)', 'kill whatever is on port 3000'],
    ['history | tail -20', 'show recent commands'],
  ],
  regex: [
    ['^ $', 'anchors: start / end of line'],
    ['\\d \\w \\s', 'digit / word char / whitespace'],
    ['+ * ?', 'one-or-more / zero-or-more / optional'],
    ['{2,5}', 'between 2 and 5 repetitions'],
    ['[abc] [^abc]', 'character set / negated set'],
    ['(a|b)', 'alternation group'],
    ['(?:...)', 'non-capturing group'],
    ['(?=...) (?!...)', 'lookahead / negative lookahead'],
    ['\\b', 'word boundary'],
    ['.*? vs .*', 'lazy vs greedy matching'],
  ],
  markdown: [
    ['# ## ###', 'headings level 1–3'],
    ['**bold** *italic* `code`', 'inline formatting'],
    ['[text](url)', 'link'],
    ['![alt](url)', 'image'],
    ['```lang ... ```', 'fenced code block with syntax highlight'],
    ['- item / 1. item', 'bullet / numbered list'],
    ['> quote', 'blockquote'],
    ['| a | b |', 'table row, with |---|---| separator'],
    ['- [ ] task', 'checkbox list item'],
  ],
  npm: [
    ['npm ls <pkg>', 'why is this package installed'],
    ['npm outdated', 'list outdated dependencies'],
    ['npm update', 'update within semver ranges'],
    ['npm i -D <pkg>', 'install as dev dependency'],
    ['npm uninstall <pkg>', 'remove a dependency'],
    ['npm run <script> -- --flag', 'pass flags through to a script'],
    ['npx <pkg>', 'run a package without installing'],
    ['npm cache clean --force', 'clear the npm cache'],
  ],
};

const TOOL_ALIASES: Record<string, string> = { shell: 'bash', md: 'markdown', terminal: 'bash', compose: 'docker' };

export function searchCheatsheets(raw: string): ActionResult[] {
  const m = raw.toLowerCase().trim().match(/^(git|docker|vim|tmux|bash|shell|terminal|regex|markdown|md|npm)(?:\s+(.+))?$/);
  if (!m) return [];
  const tool = TOOL_ALIASES[m[1]] ?? m[1];
  const sheet = SHEETS[tool];
  if (!sheet) return [];
  const query = m[2]?.trim();

  let entries: Entry[];
  if (!query) {
    entries = sheet.slice(0, 6);
  } else {
    const words = query.split(/\s+/);
    entries = sheet
      .filter(([cmd, desc]) => words.every((w) => desc.includes(w) || cmd.toLowerCase().includes(w)))
      .slice(0, 6);
    if (!entries.length) {
      // partial match: any word hits
      entries = sheet.filter(([cmd, desc]) => words.some((w) => desc.includes(w) || cmd.toLowerCase().includes(w))).slice(0, 5);
    }
  }
  return entries.map(([cmd, desc], i) => ({
    id: `cheat:${tool}:${cmd}`,
    kind: 'cheat' as const,
    icon: 'terminal',
    title: cmd,
    subtitle: `${tool} · ${desc}`,
    copyText: cmd,
    score: (query ? 0.93 : 0.6) - i * 0.01,
  }));
}
