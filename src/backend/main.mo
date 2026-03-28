import Map "mo:core/Map";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import Text "mo:core/Text";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

actor {
  module Tuning {
    public type Type = {
      name : Text;
      frequencies : [Float];
    };

    public func compare(t1 : Type, t2 : Type) : Order.Order {
      Text.compare(t1.name, t2.name);
    };
  };

  module Stats {
    public type Type = {
      xp : Nat;
      currentStreak : Nat;
      totalSessions : Nat;
      bestStreak : Nat;
    };

    public let empty : Type = {
      xp = 0;
      currentStreak = 0;
      totalSessions = 0;
      bestStreak = 0;
    };
  };

  let favorites = Map.empty<Principal, Set.Set<Text>>();
  let stats = Map.empty<Principal, Stats.Type>();
  let tunings = Map.empty<Principal, Set.Set<Tuning.Type>>();

  public shared ({ caller }) func saveFavoriteChord(chord : Text) : async () {
    if (chord == "") { Runtime.trap("Chord name cannot be empty") };
    let userFavorites = switch (favorites.get(caller)) {
      case (null) { Set.empty<Text>() };
      case (?fav) { fav };
    };
    if (userFavorites.contains(chord)) { Runtime.trap("Chord already saved as favorite") };
    userFavorites.add(chord);
    favorites.add(caller, userFavorites);
  };

  public shared ({ caller }) func removeFavoriteChord(chord : Text) : async () {
    switch (favorites.get(caller)) {
      case (null) { Runtime.trap("No favorites to remove") };
      case (?userFavorites) {
        if (not userFavorites.contains(chord)) { Runtime.trap("Chord not found in favorites") };
        userFavorites.remove(chord);
        favorites.add(caller, userFavorites);
      };
    };
  };

  public query ({ caller }) func listFavoriteChords() : async [Text] {
    let userFavorites = switch (favorites.get(caller)) {
      case (null) { return [] };
      case (?fav) { fav };
    };
    userFavorites.values().toArray().sort();
  };

  public shared ({ caller }) func addTuning(name : Text, frequencies : [Float]) : async () {
    if (name == "") { Runtime.trap("Tuning name cannot be empty") };
    if (frequencies.size() != 6) { Runtime.trap("Incorrect number of frequencies") };
    let newTuning : Tuning.Type = { name; frequencies };
    let userTunings = switch (tunings.get(caller)) {
      case (null) { Set.empty<Tuning.Type>() };
      case (?tunes) { tunes };
    };
    if (userTunings.contains(newTuning)) { Runtime.trap("Tuning already exists") };
    userTunings.add(newTuning);
    tunings.add(caller, userTunings);
  };

  public shared ({ caller }) func deleteTuning(name : Text) : async () {
    let userTunings = switch (tunings.get(caller)) {
      case (null) { Runtime.trap("No tunings to delete") };
      case (?tunes) { tunes };
    };
    let foundTuning = userTunings.values().find(func(t) { t.name == name });
    switch (foundTuning) {
      case (null) { Runtime.trap("Tuning not found") };
      case (?tuning) {
        userTunings.remove(tuning);
        tunings.add(caller, userTunings);
      };
    };
  };

  public query ({ caller }) func listTunings() : async [Tuning.Type] {
    let userTunings = switch (tunings.get(caller)) {
      case (null) { return [] };
      case (?tunes) { tunes };
    };
    userTunings.values().toArray().sort();
  };

  public shared ({ caller }) func updateStats(newStats : Stats.Type) : async () {
    stats.add(caller, newStats);
  };

  public query ({ caller }) func getStats() : async Stats.Type {
    switch (stats.get(caller)) {
      case (null) { Stats.empty };
      case (?userStats) { userStats };
    };
  };
};
