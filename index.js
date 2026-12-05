(function (vendetta) {
  "use strict";

  const { findByProps } = vendetta.metro;
  const { React, ReactNative } = vendetta.metro.common;
  const { storage } = vendetta.plugin;
  const { Forms } = vendetta.ui.components;

  const { ScrollView, View, Text } = ReactNative;
  const { FormSection, FormSwitchRow, FormSliderRow, FormRow } = Forms;

  const MediaEngineActions = findByProps("setInputVolume", "setNoiseSuppression");

  const PREBUILT_SETS = {
    "ANTI-PC RAZOR": {
      subtitle: "220% Native Gain • -36dB Tight Gate • Raw Bypass",
      inputVolume: 220,
      gateDb: -36,
      rawBypass: true,
    },
    "MAX": {
      subtitle: "250% Max Native Gain • -36dB Gate • Raw Bypass",
      inputVolume: 250,
      gateDb: -36,
      rawBypass: true,
    },
    "UPFRONT": {
      subtitle: "240% Push • -34dB Fast Gate • Raw Bypass",
      inputVolume: 240,
      gateDb: -34,
      rawBypass: true,
    },
    "BEHIND": {
      subtitle: "175% Gain • -40dB Open Gate • Raw Bypass",
      inputVolume: 175,
      gateDb: -40,
      rawBypass: true,
    },
    "CLEAN MIC": {
      subtitle: "100% Natural Gain • -48dB Gate • Krisp/AEC On",
      inputVolume: 100,
      gateDb: -48,
      rawBypass: false,
    },
  };

  if (storage.activeSet === undefined) storage.activeSet = "ANTI-PC RAZOR";
  if (storage.inputVolume === undefined) storage.inputVolume = 220;
  if (storage.gateDb === undefined) storage.gateDb = -36;
  if (storage.rawBypass === undefined) storage.rawBypass = true;

  function applyNativeSet() {
    if (!MediaEngineActions) return;

    if (MediaEngineActions.setInputVolume) {
      MediaEngineActions.setInputVolume(storage.inputVolume);
    }
    if (MediaEngineActions.setVoiceActivityThreshold) {
      MediaEngineActions.setVoiceActivityThreshold(storage.gateDb);
    }

    if (storage.rawBypass) {
      if (MediaEngineActions.setNoiseSuppression) MediaEngineActions.setNoiseSuppression(false);
      if (MediaEngineActions.setNoiseCancellation) MediaEngineActions.setNoiseCancellation(false);
      if (MediaEngineActions.setEchoCancellation) MediaEngineActions.setEchoCancellation(false);
      if (MediaEngineActions.setAutomaticGainControl) MediaEngineActions.setAutomaticGainControl(false);
    } else {
      if (MediaEngineActions.setNoiseSuppression) MediaEngineActions.setNoiseSuppression(true);
      if (MediaEngineActions.setEchoCancellation) MediaEngineActions.setEchoCancellation(true);
      if (MediaEngineActions.setAutomaticGainControl) MediaEngineActions.setAutomaticGainControl(true);
    }
  }

  return {
    onLoad: function () {
      applyNativeSet();
    },
    onUnload: function () {
      if (MediaEngineActions) {
        if (MediaEngineActions.setInputVolume) MediaEngineActions.setInputVolume(100);
        if (MediaEngineActions.setEchoCancellation) MediaEngineActions.setEchoCancellation(true);
        if (MediaEngineActions.setNoiseSuppression) MediaEngineActions.setNoiseSuppression(true);
        if (MediaEngineActions.setAutomaticGainControl) MediaEngineActions.setAutomaticGainControl(true);
      }
    },
    settings: function () {
      const [, forceUpdate] = React.useReducer(function (x) { return x + 1; }, 0);

      const selectSet = function (name) {
        const cfg = PREBUILT_SETS[name];
        if (!cfg) return;
        storage.activeSet = name;
        storage.inputVolume = cfg.inputVolume;
        storage.gateDb = cfg.gateDb;
        storage.rawBypass = cfg.rawBypass;
        applyNativeSet();
        forceUpdate();
      };

      const presetRows = Object.entries(PREBUILT_SETS).map(function (entry) {
        const name = entry[0];
        const cfg = entry[1];
        return React.createElement(FormRow, {
          key: name,
          label: storage.activeSet === name ? "★ " + name + " (ACTIVE)" : name,
          subLabel: cfg.subtitle,
          onPress: function () { selectSet(name); },
        });
      });

      return React.createElement(
        ScrollView,
        { style: { flex: 1 } },
        React.createElement(
          View,
          {
            style: {
              backgroundColor: "#140b11",
              padding: 14,
              margin: 12,
              borderRadius: 10,
              borderLeftWidth: 4,
              borderLeftColor: "#ff2a5f",
            },
          },
          React.createElement(
            Text,
            { style: { color: "#fff", fontWeight: "bold", fontSize: 15 } },
            "BAZZ B // NATIVE RACK SETS"
          ),
          React.createElement(
            Text,
            { style: { color: "#ff7597", fontSize: 12, marginTop: 4 } },
            "Active: " + storage.activeSet + " • Gain: " + Math.round(storage.inputVolume) + "% • Gate: " + storage.gateDb + "dB"
          )
        ),
        React.createElement(FormSection, { title: "PREBUILT SETS (1-TAP APPLY)" }, presetRows),
        React.createElement(
          FormSection,
          { title: "LIVE NATIVE TUNING" },
          React.createElement(FormSliderRow, {
            label: "Input Volume: " + Math.round(storage.inputVolume) + "%",
            value: storage.inputVolume,
            minimumValue: 50,
            maximumValue: 250,
            step: 5,
            onValueChange: function (v) {
              storage.inputVolume = v;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            },
          }),
          React.createElement(FormSliderRow, {
            label: "Hold Gate Threshold: " + storage.gateDb + " dB",
            value: storage.gateDb,
            minimumValue: -75,
            maximumValue: -20,
            step: 1,
            onValueChange: function (v) {
              storage.gateDb = v;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            },
          }),
          React.createElement(FormSwitchRow, {
            label: "Raw Mic Bypass (Disable Krisp / AEC / AGC)",
            subLabel: "Prevents Discord from muting or leveling loud peaks",
            value: storage.rawBypass,
            onValueChange: function (v) {
              storage.rawBypass = v;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            },
          })
        )
      );
    },
  };
})(vendetta);
      
