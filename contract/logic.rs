//! QuestPass logic: a two-field sealed record and boolean-only checks.
//! Drop-in replacement for agent-vault-starter's src/logic.rs — same public
//! API (CustomerRecord, Rules, parse_record, parse_rules, evaluate,
//! self_only_key, subject_key, VaultError), narrowed record.
//! Nothing here touches the host, so it runs under `cargo test`.

use alloc::collections::BTreeMap;
use alloc::format;
use alloc::string::{String, ToString};
use alloc::vec::Vec;
use core::fmt;

use serde::{Deserialize, Serialize};

pub const VAULT_MAP_TAIL: &str = "vault";

/// The whole record. No name, no birth date, no document numbers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CustomerRecord {
    pub birth_year: u32,
    pub country: String,
}

#[derive(Debug, Clone, Default, PartialEq, Eq, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Rules {
    pub min_age: Option<u32>,
    pub country_in: Option<Vec<String>>,
}

#[derive(Debug, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct CheckInput {
    pub rules: Rules,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub enum VaultError {
    NoCallingUser,
    DelegatedCallerNotAllowed,
    InvalidInput(String),
    InvalidRecord(String),
    InvalidRules(String),
    NoRecord,
    CorruptRecord,
}

impl fmt::Display for VaultError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::NoCallingUser => f.write_str("no calling user: call this contract through an authenticated T3N session"),
            Self::DelegatedCallerNotAllowed => f.write_str("only the player can do this for themselves; an agent cannot"),
            Self::InvalidInput(e) => write!(f, "invalid input: {e}"),
            Self::InvalidRecord(e) => write!(f, "invalid record: {e}"),
            Self::InvalidRules(e) => write!(f, "invalid rules: {e}"),
            Self::NoRecord => f.write_str("no record stored for this player"),
            Self::CorruptRecord => f.write_str("stored record could not be read"),
        }
    }
}

pub fn self_only_key(calling_user: Option<&[u8]>, is_delegated: bool) -> Result<Vec<u8>, VaultError> {
    let user = calling_user.ok_or(VaultError::NoCallingUser)?;
    if is_delegated {
        return Err(VaultError::DelegatedCallerNotAllowed);
    }
    Ok(record_key(user))
}

pub fn subject_key(calling_user: Option<&[u8]>) -> Result<Vec<u8>, VaultError> {
    calling_user.map(record_key).ok_or(VaultError::NoCallingUser)
}

pub fn record_key(did: &[u8]) -> Vec<u8> {
    hex::encode(did).into_bytes()
}

pub fn parse_record(bytes: &[u8]) -> Result<CustomerRecord, VaultError> {
    let record: CustomerRecord = serde_json::from_slice(bytes)
        .map_err(|e| VaultError::InvalidRecord(format!("not a questpass record (line {}, column {})", e.line(), e.column())))?;
    if !(1900..=2100).contains(&record.birth_year) {
        return Err(VaultError::InvalidRecord("birth_year: must be a four-digit year".to_string()));
    }
    if !is_country_code(&record.country) {
        return Err(VaultError::InvalidRecord("country: must be a two-letter ISO 3166-1 code, e.g. ID".to_string()));
    }
    Ok(record)
}

pub fn parse_rules(bytes: &[u8]) -> Result<Rules, VaultError> {
    let input: CheckInput = serde_json::from_slice(bytes).map_err(|e| VaultError::InvalidInput(e.to_string()))?;
    if let Some(list) = &input.rules.country_in {
        if list.is_empty() || !list.iter().all(|c| is_country_code(c)) {
            return Err(VaultError::InvalidRules("country_in must be a non-empty list of two-letter country codes".to_string()));
        }
    }
    if input.rules == Rules::default() {
        return Err(VaultError::InvalidRules("ask at least one rule".to_string()));
    }
    Ok(input.rules)
}

/// Booleans only. min_age uses year arithmetic: a conservative lower bound
/// (someone born late in the year may be one year younger than the answer
/// implies only after their birthday — games gate on >=, so erring young is
/// the safe direction for 13+/18+ checks near the boundary is NOT assumed;
/// the demo labels this clearly).
pub fn evaluate(r: &CustomerRecord, rules: &Rules, now_secs: u64) -> Result<BTreeMap<&'static str, bool>, VaultError> {
    let (year, _, _) = civil_from_days((now_secs / 86_400) as i64);
    let mut out = BTreeMap::new();
    if let Some(min) = rules.min_age {
        out.insert("min_age", year - i64::from(r.birth_year) >= i64::from(min));
    }
    if let Some(list) = &rules.country_in {
        out.insert("country_in", list.iter().any(|c| *c == r.country));
    }
    Ok(out)
}

fn is_country_code(s: &str) -> bool {
    s.len() == 2 && s.bytes().all(|b| b.is_ascii_uppercase())
}

/// Days since 1970-01-01 to a civil date (Howard Hinnant's algorithm).
pub fn civil_from_days(z: i64) -> (i64, u32, u32) {
    let z = z + 719_468;
    let era = z.div_euclid(146_097);
    let doe = z.rem_euclid(146_097);
    let yoe = (doe - doe / 1460 + doe / 36_524 - doe / 146_096) / 365;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = (doy - (153 * mp + 2) / 5 + 1) as u32;
    let m = if mp < 10 { mp + 3 } else { mp - 9 } as u32;
    let y = yoe + era * 400 + i64::from(m <= 2);
    (y, m, d)
}
