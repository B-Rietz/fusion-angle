// The commit this checkout's HEAD names, for a test that
// pins the sha a launcher reads from git.

export function headSha(): string {
    const output = new Deno.Command('git', {
        args: ['rev-parse', 'HEAD'],
        stdout: 'piped',
        stderr: 'piped',
    }).outputSync();
    const decoder = new TextDecoder();
    if (!output.success) {
        throw new Error(
            'git rev-parse HEAD failed: '
            + decoder.decode(output.stderr),
        );
    }
    return decoder.decode(output.stdout).trim();
}
