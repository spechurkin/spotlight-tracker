export function getPlayerCharacterAssignments(users = []) {
    const assignments = new Map();

    for (const user of users ?? []) {
        const actorId = String(user?.character?.id ?? "").trim();
        if (user?.isGM || !actorId) continue;

        const playerNames = assignments.get(actorId) ?? [];
        const playerName = String(user?.name ?? "").trim();
        if (playerName && !playerNames.includes(playerName)) playerNames.push(playerName);
        assignments.set(actorId, playerNames);
    }

    return assignments;
}

export function getPlayerCharacterActors(actors = [], users = [], locale = undefined) {
    const players = [...(users ?? [])].filter((user) => !user?.isGM);
    const assignments = getPlayerCharacterAssignments(players);

    return [...(actors ?? [])]
        .map((actor) => {
            const actorId = String(actor?.id ?? "");
            const playerNames = [...(assignments.get(actorId) ?? [])];
            let eligible = assignments.has(actorId);
            for (const player of players) {
                if (!actor?.testUserPermission?.(player, "OWNER")) continue;
                eligible = true;
                const name = String(player?.name ?? "").trim();
                if (name && !playerNames.includes(name)) playerNames.push(name);
            }
            return {actor, playerNames, eligible};
        })
        .filter(({eligible}) => eligible)
        .sort((left, right) => String(left.actor?.name ?? "").localeCompare(String(right.actor?.name ?? ""), locale))
        .map(({actor, playerNames}) => ({actor, playerNames}));
}
