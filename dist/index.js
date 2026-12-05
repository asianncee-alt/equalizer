(function (v) {
  "use strict";

  const { findByProps } = v.metro;
  const { React, ReactNative } = v.metro.common;
  const { storage } = v.plugin;
  const { Forms } = v.ui.components;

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
    MediaEngineActions.setInputVolume?.(storage.inputVolume);
    MediaEngineActions.setVoiceActivityThreshold?.(storage.gateDb);

    if (storage.rawBypass) {
      MediaEngineActions.setNoiseSuppression?.(false);
      MediaEngineActions.setNoiseCancellation?.(false);
      MediaEngineActions.setEchoCancellation?.(false);
      MediaEngineActions.setAutomaticGainControl?.(false);
    } else {
      MediaEngineActions.setNoiseSuppression?.(true);
      MediaEngineActions.setEchoCancellation?.(true);
      MediaEngineActions.setAutomaticGainControl?.(true);
    }
  }

  return {
    onLoad() {
      applyNativeSet();
    },
    onUnload() {
      if (!MediaEngineActions) return;
      MediaEngineActions.setInputVolume?.(100);
      MediaEngineActions.setEchoCancellation?.(true);
      MediaEngineActions.setNoiseSuppression?.(true);
      MediaEngineActions.setAutomaticGainControl?.(true);
    },
    settings() {
      const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

      const selectSet = (name) => {
        const cfg = PREBUILT_SETS[name];
        if (!cfg) return;
        storage.activeSet = name;
        storage.inputVolume = cfg.inputVolume;
        storage.gateDb = cfg.gateDb;
        storage.rawBypass = cfg.rawBypass;
        applyNativeSet();
        forceUpdate();
      };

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
            `Active: ${storage.activeSet} • Gain: ${Math.round(storage.inputVolume)}% • Gate: ${storage.gateDb}dB`
          )
        ),
        React.createElement(
          FormSection,
          { title: "PREBUILT SETS (1-TAP APPLY)" },
          Object.entries(PREBUILT_SETS).map(([name, cfg]) =>
            React.createElement(FormRow, {
              key: name,
              label: storage.activeSet === name ? `★ ${name} (ACTIVE)` : name,
              subLabel: cfg.subtitle,
              onPress: () => selectSet(name),
            })
          )
        ),
        React.createElement(
          FormSection,
          { title: "LIVE NATIVE TUNING" },
          React.createElement(FormSliderRow, {
            label: `Input Volume: ${Math.round(storage.inputVolume)}%`,
            value: storage.inputVolume,
            minimumValue: 50,
            maximumValue: 250,
            step: 5,
            onValueChange: (val) => {
              storage.inputVolume = val;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            },
          }),
          React.createElement(FormSliderRow, {
            label: `Hold Gate Threshold: ${storage.gateDb} dB`,
            value: storage.gateDb,
            minimumValue: -75,
            maximumValue: -20,
            step: 1,
            onValueChange: (val) => {
              storage.gateDb = val;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            },
          }),
          React.createElement(FormSwitchRow, {
            label: "Raw Mic Bypass (Disable Krisp / AEC / AGC)",
            subLabel: "Prevents Discord from muting or leveling loud peaks",
            value: storage.rawBypass,
            onValueChange: (val) => {
              storage.rawBypass = val;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            },
          })
        )
      );
    },
  };
})(window.vendetta);
                                               
