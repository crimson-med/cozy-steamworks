use super::localplayer::PlayerSteamId;
use napi_derive::napi;

#[napi]
pub mod apps {
    use super::PlayerSteamId;
    use std::ffi::CStr;
    use std::os::raw::c_char;
    use steamworks::sys;
    use steamworks::AppId;

    // EBetaBranchFlags (steamclientpublic.h, SDK 1.64).
    const BETA_DEFAULT: u32 = 1;
    const BETA_AVAILABLE: u32 = 2;
    const BETA_PRIVATE: u32 = 4;
    const BETA_SELECTED: u32 = 8;
    const BETA_INSTALLED: u32 = 16;

    #[napi(object)]
    pub struct BetaInfo {
        pub name: String,
        pub description: String,
        /// The build currently live on this branch.
        pub build_id: u32,
        /// Raw EBetaBranchFlags bits.
        pub flags: u32,
        /// The default ("public") branch.
        pub is_default: bool,
        /// The branch can be selected.
        pub available: bool,
        /// The branch is password protected.
        pub private: bool,
        /// The branch the user has selected.
        pub selected: bool,
        /// The branch whose build is installed.
        pub installed: bool,
    }

    #[napi]
    pub fn is_subscribed_app(app_id: u32) -> bool {
        let client = crate::client::get_client();
        client.apps().is_subscribed_app(AppId(app_id))
    }
    #[napi]
    pub fn is_app_installed(app_id: u32) -> bool {
        let client = crate::client::get_client();
        client.apps().is_app_installed(AppId(app_id))
    }

    #[napi]
    pub fn is_dlc_installed(app_id: u32) -> bool {
        let client = crate::client::get_client();
        client.apps().is_dlc_installed(AppId(app_id))
    }

    #[napi]
    pub fn is_subscribed_from_free_weekend() -> bool {
        let client = crate::client::get_client();
        client.apps().is_subscribed_from_free_weekend()
    }

    #[napi]
    pub fn is_vac_banned() -> bool {
        let client = crate::client::get_client();
        client.apps().is_vac_banned()
    }

    #[napi]
    pub fn is_cybercafe() -> bool {
        let client = crate::client::get_client();
        client.apps().is_cybercafe()
    }

    #[napi]
    pub fn is_low_violence() -> bool {
        let client = crate::client::get_client();
        client.apps().is_low_violence()
    }

    #[napi]
    pub fn is_subscribed() -> bool {
        let client = crate::client::get_client();
        client.apps().is_subscribed()
    }

    #[napi]
    pub fn app_build_id() -> i32 {
        let client = crate::client::get_client();
        client.apps().app_build_id()
    }

    #[napi]
    pub fn app_install_dir(app_id: u32) -> String {
        let client = crate::client::get_client();
        client.apps().app_install_dir(AppId(app_id))
    }

    #[napi]
    pub fn app_owner() -> PlayerSteamId {
        let client = crate::client::get_client();
        let steam_id = client.apps().app_owner();
        PlayerSteamId::from_steamid(steam_id)
    }

    #[napi]
    pub fn available_game_languages() -> Vec<String> {
        let client = crate::client::get_client();
        client.apps().available_game_languages()
    }

    #[napi]
    pub fn current_game_language() -> String {
        let client = crate::client::get_client();
        client.apps().current_game_language()
    }

    #[napi]
    pub fn current_beta_name() -> Option<String> {
        let client = crate::client::get_client();
        client.apps().current_beta_name()
    }

    /// Every branch Steam knows for this app, the default "public" branch
    /// included (ISteamApps::GetNumBetas and GetBetaInfo). Compare a branch's
    /// buildId with appBuildId() to see whether a newer build is live on the
    /// selected branch. Empty when Steam reports no branches.
    #[napi]
    pub fn betas() -> Vec<BetaInfo> {
        // Hold the client so the interface pointer below is valid.
        let _client = crate::client::get_client();
        let mut out = Vec::new();
        unsafe {
            let apps = sys::SteamAPI_SteamApps_v009();
            if apps.is_null() {
                return out;
            }
            let mut available = 0;
            let mut private = 0;
            let count = sys::SteamAPI_ISteamApps_GetNumBetas(apps, &mut available, &mut private);
            for index in 0..count.max(0) {
                let mut flags: u32 = 0;
                let mut build_id: u32 = 0;
                let mut last_updated: u32 = 0;
                let mut name = [0 as c_char; 256];
                let mut description = [0 as c_char; 1024];
                let ok = sys::SteamAPI_ISteamApps_GetBetaInfo(
                    apps,
                    index,
                    &mut flags,
                    &mut build_id,
                    name.as_mut_ptr(),
                    name.len() as i32,
                    description.as_mut_ptr(),
                    description.len() as i32,
                    &mut last_updated,
                );
                if !ok {
                    continue;
                }
                // Force a terminator in case Steam filled the buffer exactly.
                name[name.len() - 1] = 0;
                description[description.len() - 1] = 0;
                out.push(BetaInfo {
                    name: CStr::from_ptr(name.as_ptr()).to_string_lossy().into_owned(),
                    description: CStr::from_ptr(description.as_ptr())
                        .to_string_lossy()
                        .into_owned(),
                    build_id,
                    flags,
                    is_default: flags & BETA_DEFAULT != 0,
                    available: flags & BETA_AVAILABLE != 0,
                    private: flags & BETA_PRIVATE != 0,
                    selected: flags & BETA_SELECTED != 0,
                    installed: flags & BETA_INSTALLED != 0,
                });
            }
        }
        out
    }
}
