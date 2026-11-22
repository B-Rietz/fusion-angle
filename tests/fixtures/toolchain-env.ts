// The variables a child needs to run deno, each only when
// set. A child given clearEnv and these sees no other
// ambient variable, so an absence it meets is the test's,
// never the operator's shell's.

const TOOLCHAIN = ['PATH', 'HOME', 'DENO_DIR'];

export function toolchainEnv(): Record<string, string> {
    return Object.fromEntries(
        TOOLCHAIN.flatMap((name) => {
            const value = Deno.env.get(name);
            return value === undefined ? [] : [[name, value]];
        }),
    );
}
