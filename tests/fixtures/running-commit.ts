// The build a test names: one valid 40-hex sha, passed
// explicitly wherever a process or a listener needs
// FA_GIT_SHA or a running commit, never defaulted.

import type { RunningCommit } from '../../shared/system-status.ts';

export const TEST_GIT_SHA = '0123456789abcdef0123456789abcdef01234567';

export const TEST_COMMIT: RunningCommit = { sha: TEST_GIT_SHA };
