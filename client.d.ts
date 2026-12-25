export declare function init(appId?: number | undefined | null): void
export declare function restartAppIfNecessary(appId: number): boolean
export declare function runCallbacks(): void
export interface PlayerSteamId {
  steamId64: bigint
  steamId32: string
  accountId: number
}
export declare namespace achievement {
  export function activate(achievement: string): boolean
  export function isActivated(achievement: string): boolean
  export function clear(achievement: string): boolean
  export function names(): Array<string>
}
export declare namespace apps {
  export interface BetaInfo {
    name: string
    description: string
    /** The build currently live on this branch. */
    buildId: number
    /** Raw EBetaBranchFlags bits. */
    flags: number
    /** The default ("public") branch. */
    isDefault: boolean
    /** The branch can be selected. */
    available: boolean
    /** The branch is password protected. */
    private: boolean
    /** The branch the user has selected. */
    selected: boolean
    /** The branch whose build is installed. */
    installed: boolean
  }
  export function isSubscribedApp(appId: number): boolean
  export function isAppInstalled(appId: number): boolean
  export function isDlcInstalled(appId: number): boolean
  export function isSubscribedFromFreeWeekend(): boolean
  export function isVacBanned(): boolean
  export function isCybercafe(): boolean
  export function isLowViolence(): boolean
  export function isSubscribed(): boolean
  export function appBuildId(): number
  export function appInstallDir(appId: number): string
  export function appOwner(): PlayerSteamId
  export function availableGameLanguages(): Array<string>
  export function currentGameLanguage(): string
  export function currentBetaName(): string | null
  /**
   * Every branch Steam knows for this app, the default "public" branch
   * included (ISteamApps::GetNumBetas and GetBetaInfo). Compare a branch's
   * buildId with appBuildId() to see whether a newer build is live on the
   * selected branch. Empty when Steam reports no branches.
   */
  export function betas(): Array<BetaInfo>
}
export declare namespace auth {
  /**
   * @param steamId64 - The user steam id or game server steam id. Use as NetworkIdentity of the remote system that will authenticate the ticket. If it is peer-to-peer then the user steam ID. If it is a game server, then the game server steam ID may be used if it was obtained from a trusted 3rd party
   * @param timeoutSeconds - The number of seconds to wait for the ticket to be validated. Default value is 10 seconds.
   */
  export function getSessionTicketWithSteamId(steamId64: bigint, timeoutSeconds?: number | undefined | null): Promise<Ticket>
  /**
   * @param ip - The string of IPv4 or IPv6 address. Use as NetworkIdentity of the remote system that will authenticate the ticket.
   * @param timeoutSeconds - The number of seconds to wait for the ticket to be validated. Default value is 10 seconds.
   */
  export function getSessionTicketWithIp(ip: string, timeoutSeconds?: number | undefined | null): Promise<Ticket>
  export function getAuthTicketForWebApi(identity: string, timeoutSeconds?: number | undefined | null): Promise<Ticket>
  export class Ticket {
    cancel(): void
    getBytes(): Buffer
  }
}
export declare namespace callback {
  export const enum SteamCallback {
    PersonaStateChange = 0,
    SteamServersConnected = 1,
    SteamServersDisconnected = 2,
    SteamServerConnectFailure = 3,
    LobbyDataUpdate = 4,
    LobbyChatUpdate = 5,
    P2PSessionRequest = 6,
    P2PSessionConnectFail = 7,
    GameLobbyJoinRequested = 8,
    MicroTxnAuthorizationResponse = 9,
    GameRichPresenceJoinRequested = 10,
    ScreenshotReady = 11
  }
  export function register<C extends keyof import('./callbacks').CallbackReturns>(steamCallback: C, handler: (value: import('./callbacks').CallbackReturns[C]) => void): Handle
  export class Handle {
    disconnect(): void
  }
}
export declare namespace cloud {
  export function isEnabledForAccount(): boolean
  export function isEnabledForApp(): boolean
  export function setEnabledForApp(enabled: boolean): void
  export function readFile(name: string): string
  export function writeFile(name: string, content: string): boolean
  export function deleteFile(name: string): boolean
  export function fileExists(name: string): boolean
  export function listFiles(): Array<FileInfo>
  export class FileInfo {
    name: string
    size: bigint
  }
}
export declare namespace friends {
  /**
   * Mirrors steamworks::FriendState. Values follow declaration order here,
   * not the SDK's EPersonaState numbering.
   */
  export const enum FriendState {
    Offline = 0,
    Online = 1,
    Invisible = 2,
    Busy = 3,
    Away = 4,
    Snooze = 5,
    LookingToTrade = 6,
    LookingToPlay = 7
  }
  export interface FriendInfo {
    steamId: PlayerSteamId
    name: string
    state: FriendState
    /** App id the friend is currently playing, 0 when not in a game. */
    playingAppId: number
  }
  /**
   * The local user's immediate friends (FriendFlags::IMMEDIATE), with
   * their online state and the app they are in.
   */
  export function getFriends(): Array<FriendInfo>
  /**
   * Persona name of any Steam user. Steam returns a placeholder such as
   * "[unknown]" when it has not cached the user; call
   * requestUserInformation first for users who are not friends.
   */
  export function getFriendName(steamId64: bigint): string
  /**
   * Ask Steam to fetch a user's persona name/avatar. Returns true when a
   * fetch was started (PersonaStateChange fires when it lands), false when
   * the data is already cached.
   */
  export function requestUserInformation(steamId64: bigint, nameOnly: boolean): boolean
  /**
   * Invite a friend to the running game with a connect string
   * (ISteamFriends::InviteUserToGame). Accepting adds the string to the
   * game's command line, or delivers GameRichPresenceJoinRequested when
   * the game is already running. Does not need the overlay.
   */
  export function inviteUserToGame(steamId64: bigint, connectString: string): void
}
export declare namespace global_stats {
  /**
   * Request the aggregated global totals for this app's global stats, plus
   * `historyDays` days of day-by-day history.
   *
   * A stat is only readable here when it is marked as aggregated in the
   * Steamworks App Admin. Steam starts aggregating from the moment that is
   * switched on and the totals trail live play by roughly a day, so this is
   * not real time data.
   *
   * `historyDays` is clamped to 60, the SDK maximum. Pass 0 for totals only.
   * The getters below return nothing until this resolves.
   *
   * Steam reports a per-request EResult that the underlying crate does not
   * surface, so this resolves for any request Steam answered, including one
   * it answered with a failure. An app with no aggregated stats therefore
   * resolves here and reads back null and empty arrays. Rejection means the
   * request itself never completed.
   */
  export function requestGlobalStats(historyDays: number): Promise<void>
  /**
   * The aggregated lifetime total of an INT global stat.
   * @returns null when the stat is not aggregated, is not an INT stat, or
   * `requestGlobalStats` has not resolved yet.
   */
  export function getGlobalStatInt64(name: string): bigint | null
  /**
   * The aggregated lifetime total of a FLOAT or AVGRATE global stat.
   * @returns null when the stat is not aggregated, is not a float stat, or
   * `requestGlobalStats` has not resolved yet.
   */
  export function getGlobalStatDouble(name: string): number | null
  /**
   * Day-by-day history for an INT global stat, most recent day first, so
   * index 0 is today and index 1 is yesterday.
   *
   * `days` is clamped to 60 and should not exceed the `historyDays` passed
   * to `requestGlobalStats`. The result is only as long as the number of
   * days Steam actually returned, and is empty when the stat is not
   * aggregated or the request has not resolved.
   */
  export function getGlobalStatHistoryInt64(name: string, days: number): Array<bigint>
}
export declare namespace input {
  export const enum InputType {
    Unknown = 'Unknown',
    SteamController = 'SteamController',
    XBox360Controller = 'XBox360Controller',
    XBoxOneController = 'XBoxOneController',
    GenericGamepad = 'GenericGamepad',
    PS4Controller = 'PS4Controller',
    AppleMFiController = 'AppleMFiController',
    AndroidController = 'AndroidController',
    SwitchJoyConPair = 'SwitchJoyConPair',
    SwitchJoyConSingle = 'SwitchJoyConSingle',
    SwitchProController = 'SwitchProController',
    MobileTouch = 'MobileTouch',
    PS3Controller = 'PS3Controller',
    PS5Controller = 'PS5Controller',
    SteamDeckController = 'SteamDeckController'
  }
  export interface AnalogActionVector {
    x: number
    y: number
  }
  export function init(): void
  export function getControllers(): Array<Controller>
  export function getActionSet(actionSetName: string): bigint
  export function getDigitalAction(actionName: string): bigint
  export function getAnalogAction(actionName: string): bigint
  export function shutdown(): void
  export class Controller {
    activateActionSet(actionSetHandle: bigint): void
    isDigitalActionPressed(actionHandle: bigint): boolean
    getAnalogActionVector(actionHandle: bigint): AnalogActionVector
    getType(): InputType
    getHandle(): bigint
  }
}
export declare namespace leaderboard {
  /** Order Steam uses to rank scores (ELeaderboardSortMethod). */
  export const enum LeaderboardSortMethod {
    /** Lower scores rank higher, the usual choice for times. */
    Ascending = 0,
    /** Higher scores rank higher, the usual choice for points. */
    Descending = 1
  }
  /** How the Steam UI formats a score (ELeaderboardDisplayType). */
  export const enum LeaderboardDisplayType {
    Numeric = 0,
    TimeSeconds = 1,
    TimeMilliSeconds = 2
  }
  /**
   * What to do when the uploaded score is worse than the stored one
   * (ELeaderboardUploadScoreMethod).
   */
  export const enum UploadScoreMethod {
    /** Keep the existing score if the new one does not beat it. */
    KeepBest = 0,
    /** Always replace the existing score. */
    ForceUpdate = 1
  }
  /** Which slice of the leaderboard to download (ELeaderboardDataRequest). */
  export const enum LeaderboardDataRequest {
    /** Absolute ranks, 1 based. */
    Global = 0,
    /** Ranks relative to the local user's own rank. */
    GlobalAroundUser = 1,
    /** Only entries belonging to the user's friends. */
    Friends = 2
  }
  export interface LeaderboardEntry {
    user: PlayerSteamId
    /** 1 based rank in the leaderboard. */
    globalRank: number
    score: number
    /**
     * Game defined payload stored with the score. Empty unless the entry
     * was downloaded with a non-zero `maxDetails`.
     */
    details: Array<number>
  }
  export interface LeaderboardScoreUploaded {
    /** The score Steam ended up storing. */
    score: number
    /**
     * Whether the stored score actually changed. False when `KeepBest`
     * discarded the upload because the old score was better.
     */
    wasChanged: boolean
    globalRankNew: number
    globalRankPrevious: number
  }
  /**
   * Look up an existing leaderboard by its Steamworks name.
   * @returns null when no leaderboard with that name exists.
   */
  export function findLeaderboard(name: string): Promise<Leaderboard | null>
  /**
   * Look up a leaderboard, creating it if it does not exist yet.
   *
   * A leaderboard created this way does not show up in the Steam Community
   * until a Community Name is set for it in the App Admin on the Steamworks
   * site, and once created it can only be modified from that site. The sort
   * method and display type therefore only apply when the leaderboard is
   * created; an existing leaderboard keeps whatever it was configured with.
   * @returns null when Steam neither found nor created the leaderboard.
   */
  export function findOrCreateLeaderboard(name: string, sortMethod: LeaderboardSortMethod, displayType: LeaderboardDisplayType): Promise<Leaderboard | null>
  /**
   * A handle to a Steam leaderboard, returned by `findLeaderboard` or
   * `findOrCreateLeaderboard`. Handles are only valid for the lifetime of
   * the Steam session, so store the leaderboard name, not the id.
   */
  export class Leaderboard {
    /** Raw SteamLeaderboard_t handle. Diagnostic only. */
    id: bigint
    /**
     * The leaderboard name as configured on Steamworks. Empty string if
     * the handle is invalid.
     */
    getName(): string
    /**
     * Total number of entries in the leaderboard. 0 if the handle is
     * invalid.
     */
    getEntryCount(): number
    /** Null if the handle is invalid or Steam reports an unknown method. */
    getSortMethod(): LeaderboardSortMethod | null
    /** Null if the handle is invalid or Steam reports an unknown type. */
    getDisplayType(): LeaderboardDisplayType | null
    /**
     * Upload a score for the local user.
     *
     * `details` is an optional game defined payload of at most 64 ints,
     * stored alongside the score and returned by `downloadEntries` when a
     * non-zero `maxDetails` is passed. Steam rate limits uploads to
     * roughly 10 per 10 minutes per user.
     *
     * @returns the stored result, or null when Steam reported the upload
     * as unsuccessful.
     */
    uploadScore(method: UploadScoreMethod, score: number, details?: Array<number> | undefined | null): Promise<LeaderboardScoreUploaded | null>
    /**
     * Download a slice of the leaderboard.
     *
     * For `Global`, `start` and `end` are absolute 1 based ranks, so
     * `1, 10` is the top ten. For `GlobalAroundUser` they are offsets
     * relative to the local user's own rank and may be negative, so
     * `-4, 5` is the user's row plus four above and five below. For
     * `Friends` the range is ignored and Steam returns every friend.
     *
     * Steam returns at most 5000 entries per request.
     *
     * `maxDetails` is how many detail ints to read back per entry, at
     * most 64. Defaults to 0, which skips details entirely.
     */
    downloadEntries(request: LeaderboardDataRequest, start: number, end: number, maxDetails?: number | undefined | null): Promise<Array<LeaderboardEntry>>
  }
}
export declare namespace localplayer {
  export function getSteamId(): PlayerSteamId
  export function getName(): string
  export function getLevel(): number
  /** @returns the 2 digit ISO 3166-1-alpha-2 format country code which client is running in, e.g. "US" or "UK". */
  export function getIpCountry(): string
  /**
   * Set a rich presence key for the local user, or clear it when value is
   * null (ISteamFriends::SetRichPresence).
   * @returns true if Steam accepted the key/value; false when the key or
   * value is too long, there are too many keys, or the key is one Steam
   * rejects (for example a malformed steam_display token).
   */
  export function setRichPresence(key: string, value?: string | undefined | null): boolean
  /** Clear every rich presence key for the local user. */
  export function clearRichPresence(): void
}
export declare namespace matchmaking {
  export const enum LobbyType {
    Private = 0,
    FriendsOnly = 1,
    Public = 2,
    Invisible = 3
  }
  /** Comparison operator for lobby list filters (ELobbyComparison). */
  export const enum LobbyComparison {
    EqualToOrLessThan = 0,
    LessThan = 1,
    Equal = 2,
    GreaterThan = 3,
    EqualToOrGreaterThan = 4,
    NotEqual = 5
  }
  /** Geographic distance filter for lobby list requests (ELobbyDistanceFilter). */
  export const enum LobbyDistanceFilter {
    /** Only lobbies in the same immediate region. */
    Close = 0,
    /** Same region or nearby regions. This is the Steam default. */
    Default = 1,
    /** Up to half-way around the globe. */
    Far = 2,
    /** No filtering, will match lobbies as far as India to NY. */
    Worldwide = 3
  }
  /** Match a lobby data string value. */
  export interface LobbyStringFilter {
    key: string
    value: string
    comparison: LobbyComparison
  }
  /** Match a lobby data numeric value. */
  export interface LobbyNumberFilter {
    key: string
    value: number
    comparison: LobbyComparison
  }
  /**
   * Sort results by closeness to a numeric lobby data value. Does not
   * filter; lobbies further from the value simply appear later.
   */
  export interface LobbyNearValueFilter {
    key: string
    value: number
  }
  /**
   * Server-side filters applied to a lobby list request. Every field is
   * optional; an empty object behaves like the unfiltered request.
   */
  export interface LobbyListFilter {
    stringFilters?: Array<LobbyStringFilter>
    numberFilters?: Array<LobbyNumberFilter>
    nearValueFilters?: Array<LobbyNearValueFilter>
    /** Only return lobbies with at least this many open slots. */
    openSlots?: number
    distance?: LobbyDistanceFilter
    /** Maximum number of lobbies to return. */
    resultCount?: number
  }
  export function createLobby(lobbyType: LobbyType, maxMembers: number): Promise<Lobby>
  export function joinLobby(lobbyId: bigint): Promise<Lobby>
  /**
   * Request the list of lobbies visible to this client. Filters are
   * applied server-side and must be supplied with the request; they do
   * not persist between calls.
   */
  export function getLobbies(filter?: LobbyListFilter | undefined | null): Promise<Array<Lobby>>
  export class Lobby {
    id: bigint
    join(): Promise<Lobby>
    leave(): void
    openInviteDialog(): void
    getMemberCount(): bigint
    getMemberLimit(): bigint | null
    getMembers(): Array<PlayerSteamId>
    getOwner(): PlayerSteamId
    /**
     * Transfer lobby ownership to another member. Only the current owner
     * may call this, and the target must already be in the lobby.
     * Members observe the change through the LobbyDataUpdate callback.
     */
    setOwner(steamId64: bigint): boolean
    /**
     * Invite a friend to this lobby (ISteamMatchmaking::InviteUserToLobby).
     * The friend gets a Steam chat invite; accepting launches the game
     * with `+connect_lobby <id>` or fires GameLobbyJoinRequested when it
     * is already running. Works without the overlay.
     * @returns true if the invite was sent
     */
    inviteUser(steamId64: bigint): boolean
    setJoinable(joinable: boolean): boolean
    getData(key: string): string | null
    setData(key: string, value: string): boolean
    deleteData(key: string): boolean
    /** Get an object containing all the lobby data */
    getFullData(): Record<string, string>
    /**
     * Merge current lobby data with provided data in a single batch
     * @returns true if all data was set successfully
     */
    mergeFullData(data: Record<string, string>): boolean
  }
}
export declare namespace networking {
  export interface P2PPacket {
    data: Buffer
    size: number
    steamId: PlayerSteamId
  }
  /** The method used to send a packet */
  export const enum SendType {
    /**
     * Send the packet directly over udp.
     *
     * Can't be larger than 1200 bytes
     */
    Unreliable = 0,
    /**
     * Like `Unreliable` but doesn't buffer packets
     * sent before the connection has started.
     */
    UnreliableNoDelay = 1,
    /**
     * Reliable packet sending.
     *
     * Can't be larger than 1 megabyte.
     */
    Reliable = 2,
    /**
     * Like `Reliable` but applies the nagle
     * algorithm to packets being sent
     */
    ReliableWithBuffering = 3
  }
  export function sendP2PPacket(steamId64: bigint, sendType: SendType, data: Buffer): boolean
  export function isP2PPacketAvailable(): number
  export function readP2PPacket(size: number): P2PPacket
  export function acceptP2PSession(steamId64: bigint): void
}
export declare namespace networking_messages {
  export interface NetworkingMessagePacket {
    data: Buffer
    size: number
    channel: number
    steamId: PlayerSteamId
  }
  export const enum MessageSendType {
    /** Send the message unreliably. Can be lost, reordered, or duplicated. */
    Unreliable = 0,
    /**
     * Like `Unreliable` but does not buffer messages sent before the
     * session is established, and disables Nagle.
     */
    UnreliableNoDelay = 1,
    /** Reliable, ordered delivery. */
    Reliable = 2,
    /**
     * Reliable delivery with Nagle disabled, so the message goes out
     * immediately instead of being coalesced with the next one.
     */
    ReliableNoNagle = 3
  }
  /**
   * High level state of a session with a peer, mirroring
   * ESteamNetworkingConnectionState.
   */
  export const enum SessionConnectionState {
    /** No session with this peer exists (or it has already been closed). */
    None = 0,
    Connecting = 1,
    FindingRoute = 2,
    Connected = 3,
    ClosedByPeer = 4,
    ProblemDetectedLocally = 5,
    /** Internal lingering states (FinWait / Linger / Dead). */
    Closing = 6
  }
  export interface SessionConnectionInfo {
    state: SessionConnectionState
    /**
     * ESteamNetConnectionEnd value. 0 when the session is healthy or
     * Steam did not record a reason (seen on loopback pipe closes).
     */
    endReason: number
    /** Non-localized diagnostic text describing why the session ended. */
    endDebug: string
    /** Internal connection description (type, peer, relay). Diagnostic only. */
    connectionDescription: string
    /**
     * Steam Datagram Relay POP the connection is routed through, as a
     * short code such as "ams". Empty when not routed through SDR.
     */
    relayPop: string
    /** Data center the remote host is in, as a short code. Empty when unknown. */
    remotePop: string
    /**
     * Whether the connection is currently routed through any relay
     * (SDR or TURN) rather than direct.
     */
    usingRelay: boolean
    pingMs: number
    /** Packet delivery success rate measured locally, 0..1. */
    connectionQualityLocal: number
    /** Packet delivery success rate as observed by the remote host, 0..1. */
    connectionQualityRemote: number
    outPacketsPerSec: number
    outBytesPerSec: number
    inPacketsPerSec: number
    inBytesPerSec: number
    pendingUnreliableBytes: number
    pendingReliableBytes: number
    sentUnackedReliableBytes: number
  }
  /**
   * Accept every incoming session. Convenient for a private playtest, but a
   * shipped host should allow only the peers it knows joined its lobby.
   */
  export function setAllowAllSessions(allow: boolean): void
  /**
   * Allow a specific peer, normally called when a lobby member joins.
   *
   * The decision is made when the peer's first message arrives, so this
   * must be called before that. If a peer's message beats the allow call
   * the session is rejected once; the sender sees it through
   * `onSessionFailed`, must call `closeSessionWithUser`, and its next send
   * opens a fresh session request that will then be accepted.
   */
  export function allowPeer(steamId64: bigint): void
  /** Revoke a peer, normally called when a lobby member leaves. */
  export function disallowPeer(steamId64: bigint): void
  /**
   * Whether a peer is currently allowed by the session policy, either
   * through `allowPeer` or `setAllowAllSessions(true)`.
   */
  export function isPeerAllowed(steamId64: bigint): boolean
  /** Clear the per-peer allow list. Does not touch `setAllowAllSessions`. */
  export function clearAllowedPeers(): void
  /**
   * Register the session request/failed handlers. Call once after init.
   * The handlers fire during `run_callbacks()`.
   *
   * `onSessionRequest` reports the peer and whether the policy accepted it.
   * `onSessionFailed` fires when a session with a peer breaks; call
   * `closeSessionWithUser` for that peer before sending to it again.
   */
  export function initSessionCallbacks(onSessionRequest: (steamId64: bigint, accepted: boolean) => void, onSessionFailed: (steamId64: bigint) => void): void
  /**
   * Send a message to a peer, opening a session implicitly if needed.
   *
   * Throws when Steam refuses the send. The error message is the EResult
   * name, for example `NoConnection` (the session is broken or was closed
   * by the peer: call `closeSessionWithUser` before retrying),
   * `LimitExceeded` (message too large or too much queued), or
   * `InvalidParam`.
   */
  export function sendMessageToUser(steamId64: bigint, sendType: MessageSendType, data: Buffer, channel: number): void
  export function receiveMessagesOnChannel(channel: number, batchSize: number): Array<NetworkingMessagePacket>
  /**
   * Close the session with a peer, discarding any queued messages.
   * Required to acknowledge a broken session before opening a new one.
   * @returns true if a session existed and was closed
   */
  export function closeSessionWithUser(steamId64: bigint): boolean
  /**
   * Query the state of the session with a peer, plus real-time statistics
   * when the session exists. `state` is `None` when there is no session.
   */
  export function getSessionConnectionInfo(steamId64: bigint): SessionConnectionInfo
}
export declare namespace overlay {
  export const enum Dialog {
    Friends = 0,
    Community = 1,
    Players = 2,
    Settings = 3,
    OfficialGameGroup = 4,
    Stats = 5,
    Achievements = 6
  }
  export const enum StoreFlag {
    None = 0,
    AddToCart = 1,
    AddToCartAndShow = 2
  }
  export function activateDialog(dialog: Dialog): void
  export function activateDialogToUser(dialog: Dialog, steamId64: bigint): void
  export function activateInviteDialog(lobbyId: bigint): void
  export function activateToWebPage(url: string): void
  export function activateToStore(appId: number, flag: StoreFlag): void
}
export declare namespace screenshots {
  /**
   * Add an image file on disk to the user's Steam screenshot library
   * (ISteamScreenshots::AddScreenshotToLibrary). The path must be absolute.
   * JPG, PNG or TGA. No thumbnail: pass none and Steam generates one.
   * The write is asynchronous; ScreenshotReady fires when it completes.
   * @returns the local screenshot handle, or null if Steam refused the file
   */
  export function addToLibrary(path: string, width: number, height: number): number | null
  /**
   * Caption a screenshot with a location (ISteamScreenshots::SetLocation),
   * e.g. "Deep Sea". Call after ScreenshotReady for that handle.
   * @returns Steam's accepted flag
   */
  export function setLocation(handle: number, location: string): boolean
  /**
   * Tag a Steam user as appearing in a screenshot (ISteamScreenshots::TagUser).
   * Call after ScreenshotReady for that handle. May be called several times.
   * @returns Steam's accepted flag
   */
  export function tagUser(handle: number, steamId64: bigint): boolean
}
export declare namespace stats {
  export function getInt(name: string): number | null
  export function setInt(name: string, value: number): boolean
  export function store(): boolean
  export function resetAll(achievementsToo: boolean): boolean
}
export declare namespace utils {
  export function getAppId(): number
  export function getServerRealTime(): number
  export function isSteamRunningOnSteamDeck(): boolean
  export const enum GamepadTextInputMode {
    Normal = 0,
    Password = 1
  }
  export const enum GamepadTextInputLineMode {
    SingleLine = 0,
    MultipleLines = 1
  }
  /** @returns the entered text, or null if cancelled or could not show the input */
  export function showGamepadTextInput(inputMode: GamepadTextInputMode, inputLineMode: GamepadTextInputLineMode, description: string, maxCharacters: number, existingText?: string | undefined | null): Promise<string | null>
  export const enum FloatingGamepadTextInputMode {
    SingleLine = 0,
    MultipleLines = 1,
    Email = 2,
    Numeric = 3
  }
  /** @returns true if the floating keyboard was shown, otherwise, false */
  export function showFloatingGamepadTextInput(keyboardMode: FloatingGamepadTextInputMode, x: number, y: number, width: number, height: number): Promise<boolean>
}
