import SourcePanel from "./SourcePanel";

const sampleChunks = [
  { id: "c001", page: 1, clause_id: "S1", text: "Scope. This standard specifies requirements for the integrity of motor vehicle fuel systems." },
  { id: "c002", page: 1, clause_id: "S2", text: "Purpose. The purpose of this standard is to reduce deaths and injuries occurring from fires that result from fuel spillage during and after motor vehicle crashes." },
  { id: "c006", page: 1, clause_id: "S5.6", text: "Fuel spillage; rollover. Fuel spillage in any rollover test, from the onset of rotational motion, shall not exceed a total of 142 g for the first 5 minutes of testing at each successive 90° increment." },
  { id: "c010", page: 2, clause_id: "S6.2(b)", text: "Vehicles manufactured on or after September 1, 2006. When the vehicle is impacted from the rear by a moving deformable barrier 80 ± 1.0 km/h with a 70 percent overlap..." },
];

export default {
  title: "Chat/SourcePanel",
  component: SourcePanel,
  parameters: { layout: "fullscreen" },
  argTypes: { onClose: { action: "closed" } },
};

export const Default = {
  args: {
    docTitle: "49 CFR §571.301 — FMVSS No. 301",
    chunks: sampleChunks,
    activeChunkId: "c006",
  },
  render: (args) => (
    <div style={{ height: 500, display: "flex", justifyContent: "flex-end", background: "var(--color-paper)" }}>
      <SourcePanel {...args} />
    </div>
  ),
};

export const NoActiveChunk = {
  args: {
    docTitle: "49 CFR §571.301 — FMVSS No. 301",
    chunks: sampleChunks,
    activeChunkId: null,
  },
  render: Default.render,
};
