import CitationPill from "./CitationPill";

export default {
  title: "Chat/CitationPill",
  component: CitationPill,
  parameters: { layout: "centered" },
  argTypes: {
    onClick: { action: "clicked" },
  },
};

export const Default = {
  args: { clauseId: "S6.2(b)", page: 2 },
};

export const Active = {
  args: { clauseId: "S6.2(b)", page: 2, active: true },
};

export const LongClauseId = {
  args: { clauseId: "S6.3(c)(2)(iii)", page: 3 },
};

export const InSentence = {
  render: (args) => (
    <p style={{ fontFamily: "var(--font-body)", fontSize: "15px", maxWidth: 420 }}>
      Vehicles manufactured on or after September 1, 2006 must use a barrier moving at
      80 ± 1.0 km/h <CitationPill {...args} />, replacing the earlier 48 km/h barrier.
    </p>
  ),
  args: { clauseId: "S6.2(b)", page: 2 },
};
