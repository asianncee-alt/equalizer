({
  onLoad: function () {
    var m = vendetta.metro.findByProps("setInputVolume", "setNoiseSuppression");
    var s = vendetta.plugin.storage;
    if (s.activeSet === undefined) s.activeSet = "ANTI-PC RAZOR";
    if (s.inputVolume === undefined) s.inputVolume = 220;
    if (s.gateDb === undefined) s.gateDb = -36;
    if (s.rawBypass === undefined) s.rawBypass = true;
    if (m) {
      if (m.setInputVolume) m.setInputVolume(s.inputVolume);
      if (m.setVoiceActivityThreshold) m.setVoiceActivityThreshold(s.gateDb);
      var off = !s.rawBypass;
      if (m.setNoiseSuppression) m.setNoiseSuppression(off);
      if (m.setNoiseCancellation) m.setNoiseCancellation(off);
      if (m.setEchoCancellation) m.setEchoCancellation(off);
      if (m.setAutomaticGainControl) m.setAutomaticGainControl(off);
    }
  },
  onUnload: function () {
    var m = vendetta.metro.findByProps("setInputVolume", "setNoiseSuppression");
    if (m) {
      if (m.setInputVolume) m.setInputVolume(100);
      if (m.setEchoCancellation) m.setEchoCancellation(true);
      if (m.setNoiseSuppression) m.setNoiseSuppression(true);
      if (m.setAutomaticGainControl) m.setAutomaticGainControl(true);
    }
  },
  settings: function () {
    var React = vendetta.metro.common.React;
    var RN = vendetta.metro.common.ReactNative;
    var Forms = vendetta.ui.components.Forms;
    var s = vendetta.plugin.storage;
    var m = vendetta.metro.findByProps("setInputVolume", "setNoiseSuppression");

    var pair = React.useReducer(function (x) { return x + 1; }, 0);
    var forceUpdate = pair[1];

    var SETS = {
      "ANTI-PC RAZOR": { sub: "220% Native Gain - -36dB Tight Gate - Raw Bypass", vol: 220, gate: -36, raw: true },
      "MAX": { sub: "250% Max Native Gain - -36dB Gate - Raw Bypass", vol: 250, gate: -36, raw: true },
      "UPFRONT": { sub: "240% Push - -34dB Fast Gate - Raw Bypass", vol: 240, gate: -34, raw: true },
      "BEHIND": { sub: "175% Gain - -40dB Open Gate - Raw Bypass", vol: 175, gate: -40, raw: true },
      "CLEAN MIC": { sub: "100% Natural Gain - -48dB Gate - Krisp/AEC On", vol: 100, gate: -48, raw: false }
    };

    function apply() {
      if (!m) return;
      if (m.setInputVolume) m.setInputVolume(s.inputVolume);
      if (m.setVoiceActivityThreshold) m.setVoiceActivityThreshold(s.gateDb);
      var off = !s.rawBypass;
      if (m.setNoiseSuppression) m.setNoiseSuppression(off);
      if (m.setNoiseCancellation) m.setNoiseCancellation(off);
      if (m.setEchoCancellation) m.setEchoCancellation(off);
      if (m.setAutomaticGainControl) m.setAutomaticGainControl(off);
    }

    function pick(name) {
      var c = SETS[name];
      if (!c) return;
      s.activeSet = name;
      s.inputVolume = c.vol;
      s.gateDb = c.gate;
      s.rawBypass = c.raw;
      apply();
      forceUpdate();
    }

    var rows = Object.keys(SETS).map(function (name) {
      var c = SETS[name];
      return React.createElement(Forms.FormRow, {
        key: name,
        label: s.activeSet === name ? "* " + name + " (ACTIVE)" : name,
        subLabel: c.sub,
        onPress: function () { pick(name); }
      });
    });

    return React.createElement(
      RN.ScrollView,
      { style: { flex: 1 } },
      React.createElement(
        RN.View,
        { style: { backgroundColor: "#140b11", padding: 14, margin: 12, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: "#ff2a5f" } },
        React.createElement(RN.Text, { style: { color: "#fff", fontWeight: "bold", fontSize: 15 } }, "BAZZ B // NATIVE RACK SETS"),
        React.createElement(RN.Text, { style: { color: "#ff7597", fontSize: 12, marginTop: 4 } }, "Active: " + s.activeSet + " | Gain: " + Math.round(s.inputVolume) + "% | Gate: " + s.gateDb + "dB")
      ),
      React.createElement(Forms.FormSection, { title: "PREBUILT SETS (1-TAP APPLY)" }, rows),
      React.createElement(
        Forms.FormSection,
        { title: "LIVE NATIVE TUNING" },
        React.createElement(Forms.FormSliderRow, {
          label: "Input Volume: " + Math.round(s.inputVolume) + "%",
          value: s.inputVolume,
          minimumValue: 50,
          maximumValue: 250,
          step: 5,
          onValueChange: function (val) { s.inputVolume = val; s.activeSet = "CUSTOM"; apply(); forceUpdate(); }
        }),
        React.createElement(Forms.FormSliderRow, {
          label: "Hold Gate Threshold: " + s.gateDb + " dB",
          value: s.gateDb,
          minimumValue: -75,
          maximumValue: -20,
          step: 1,
          onValueChange: function (val) { s.gateDb = val; s.activeSet = "CUSTOM"; apply(); forceUpdate(); }
        }),
        React.createElement(Forms.FormSwitchRow, {
          label: "Raw Mic Bypass (Disable Krisp / AEC / AGC)",
          subLabel: "Prevents Discord from muting or leveling loud peaks",
          value: s.rawBypass,
          onValueChange: function (val) { s.rawBypass = val; s.activeSet = "CUSTOM"; apply(); forceUpdate(); }
        })
      )
    );
  }
})
