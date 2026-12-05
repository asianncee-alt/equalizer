import { findByProps } from "@vendetta/metro";
import { React, ReactNative } from "@vendetta/metro/common";
import { storage } from "@vendetta/plugin";
import { Forms } from "@vendetta/ui/components";

const { ScrollView, View, Text } = ReactNative;
const { FormSection, FormSwitchRow, FormSliderRow, FormRow } = Forms;

const MediaEngineActions = findByProps("setInputVolume", "setNoiseSuppression");

const PREBUILT_SETS: Record<string, {
  subtitle: string;
  inputVolume: number;
  gateDb: number;
  rawBypass: boolean;
}> = {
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

storage.activeSet ??= "ANTI-PC RAZOR";
storage.inputVolume ??= 220;
storage.gateDb ??= -36;
storage.rawBypass ??= true;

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

export default {
  onLoad() {
    applyNativeSet();
  },

  onUnload() {
    MediaEngineActions?.setInputVolume?.(100);
    MediaEngineActions?.setEchoCancellation?.(true);
    MediaEngineActions?.setNoiseSuppression?.(true);
    MediaEngineActions?.setAutomaticGainControl?.(true);
  },

  settings() {
    const [, forceUpdate] = React.useReducer((x) => x + 1, 0);

    const selectSet = (name: string) => {
      const cfg = PREBUILT_SETS[name];
      if (!cfg) return;
      storage.activeSet = name;
      storage.inputVolume = cfg.inputVolume;
      storage.gateDb = cfg.gateDb;
      storage.rawBypass = cfg.rawBypass;
      applyNativeSet();
      forceUpdate();
    };

    return (
      <ScrollView style={{ flex: 1 }}>
        <View style={{ backgroundColor: "#140b11", padding: 14, margin: 12, borderRadius: 10, borderLeftWidth: 4, borderLeftColor: "#ff2a5f" }}>
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 15 }}>BAZZ B // NATIVE RACK SETS</Text>
          <Text style={{ color: "#ff7597", fontSize: 12, marginTop: 4 }}>
            Active: {storage.activeSet} • Gain: {Math.round(storage.inputVolume)}% • Gate: {storage.gateDb}dB
          </Text>
        </View>

        <FormSection title="PREBUILT SETS (1-TAP APPLY)">
          {Object.entries(PREBUILT_SETS).map(([name, cfg]) => (
            <FormRow
              key={name}
              label={storage.activeSet === name ? `★ ${name} (ACTIVE)` : name}
              subLabel={cfg.subtitle}
              onPress={() => selectSet(name)}
            />
          ))}
        </FormSection>

        <FormSection title="LIVE NATIVE TUNING">
          <FormSliderRow
            label={`Input Volume: ${Math.round(storage.inputVolume)}%`}
            value={storage.inputVolume}
            minimumValue={50}
            maximumValue={250}
            step={5}
            onValueChange={(v: number) => {
              storage.inputVolume = v;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            }}
          />
          <FormSliderRow
            label={`Hold Gate Threshold: ${storage.gateDb} dB`}
            value={storage.gateDb}
            minimumValue={-75}
            maximumValue={-20}
            step={1}
            onValueChange={(v: number) => {
              storage.gateDb = v;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            }}
          />
          <FormSwitchRow
            label="Raw Mic Bypass (Disable Krisp / AEC / AGC)"
            subLabel="Prevents Discord from muting or leveling loud peaks"
            value={storage.rawBypass}
            onValueChange={(v: boolean) => {
              storage.rawBypass = v;
              storage.activeSet = "CUSTOM";
              applyNativeSet();
              forceUpdate();
            }}
          />
        </FormSection>
      </ScrollView>
    );
  },
};
          
