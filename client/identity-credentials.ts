import {
    generateIdentifier,
} from '../shared/identifier.ts';
import {
    nowUtc,
    type Id,
    type IdentityCredentialEntity,
    type IdentityCredentialKind,
    type IdentityCredentialStatus,
} from '../shared/types.ts';
import {
    latestByKey,
} from '../shared/ledger-reduction.ts';
import type { RequestContext } from './request-context.ts';

async function appendCredentialEvent(
    ctx: RequestContext,
    identityId: Id,
    kind: IdentityCredentialKind,
    status: IdentityCredentialStatus,
): Promise<void> {
    const id = generateIdentifier();
    await ctx.PUT(
        `identities/${identityId}/credentials/${id}`,
        {
            identity_id: identityId,
            kind,
            status,
            at: nowUtc(),
        },
    );
}

export async function
postIdentityCredentialRevocation(
    ctx: RequestContext,
    identityId: Id,
    kind: IdentityCredentialKind,
): Promise<void> {
    // A revocation is a new event that marks the kind
    // revoked; the server mints every verifier, so the
    // client sends none.
    await appendCredentialEvent(ctx, identityId, kind, 'revoked');
}

export interface IdentityCredentialState {
    active: IdentityCredentialKind[];
}

// Reduce the ledger to the CURRENT validity per kind.
export async function getIdentityCredentialState(
    ctx: RequestContext,
    identityId: Id,
): Promise<IdentityCredentialState> {
    // The server filters the nested collection to the parent
    // identity by its identity_id FK, so no client filter is
    // needed.
    const forIdentity = (await ctx.GETCollection<
        IdentityCredentialEntity
    >('identities/' + identityId + '/credentials/'))
        .map((m) => m.body().toValue());
    // Latest by `at`, not array order — a snapshot reimport
    // or concurrent write can reorder rows. latestByKey's
    // default >= tiebreak is the secure direction.
    const latestByKind = latestByKey(forIdentity, ev => ev.kind);
    const active: IdentityCredentialKind[] = [];
    for (const [kind, last] of latestByKind) {
        if (last.status !== 'revoked') {
            active.push(kind);
        }
    }
    return { active };
}
