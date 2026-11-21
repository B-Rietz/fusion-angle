// Mint/verify require FA_JWT_HMAC_SIGNING_KEY. Tests that
// import token-fixtures or this module get a deterministic
// key so a bare `deno test` run — skipping ./bin/test's own
// export — still signs.
// Registers the cheap test hasher so seed/login paths
// that call hashPassword() do not throw.
import { setPasswordHasher } from
    '../shared/password-hash.ts';
import { testHashPassword } from './mock-seed.ts';

if (
    Deno.env.get('FA_JWT_HMAC_SIGNING_KEY') === undefined
    || Deno.env.get('FA_JWT_HMAC_SIGNING_KEY') === ''
) {
    Deno.env.set(
        'FA_JWT_HMAC_SIGNING_KEY', 'test-hmac-signing-key',
    );
}
setPasswordHasher(testHashPassword);
