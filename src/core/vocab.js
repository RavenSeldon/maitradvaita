// The controlled vocabulary. Every value in src/data must come from here.
// Changing this file changes the contract: log the reason in docs/CORRECTIONS.md.

export const LAYERS = ['record', 'relation', 'interpretation', 'myth'];

// Node kinds and the layer each belongs to.
export const NODE_KINDS = {
  work: 'record',        // a project in the CANON (requires canonicalUrl)
  artifact: 'record',    // a paper, chapter, app, post, release
  finding: 'record',     // a result (requires scope copied from its source)
  method: 'record',      // a shared method: the target of METHODOLOGICAL relations
  concept: 'record',     // a shared named concept: the target of names_concept
  question: 'record',    // an open question a work poses
  contributor: 'record', // a person, AI collaborator or collective
  motif: 'myth',         // a symbol, archetype or echo: never evidence
};

// Relation families: layer, tier, allowed subtypes, whether a caveat is required.
// Authorship topology = CONTRIBUTION. Everything else is semantic topology.
export const RELATIONS = {
  DOCUMENTARY: { layer: 'relation', tier: 'documented', caveat: false,
    subtypes: ['contains', 'cites', 'documents', 'discusses', 'supersedes', 'names_concept'] },
  METHODOLOGICAL: { layer: 'relation', tier: 'documented', caveat: false,
    subtypes: ['uses_method', 'adapts_method', 'implements_mechanism'] },
  CONTRIBUTION: { layer: 'relation', tier: 'documented', caveat: false,
    subtypes: ['authored', 'developed', 'organized', 'edited', 'reviewed', 'drafted_with', 'contributed', 'gave'] },
  STRUCTURAL_ANALOGY: { layer: 'interpretation', tier: 'comparative', caveat: true,
    subtypes: ['comparable_pattern', 'cross_domain_parallel'] },
  CONTRAST: { layer: 'interpretation', tier: 'comparative', caveat: true,
    subtypes: ['disagrees_with', 'qualifies', 'counters'] },
  ORIGINAL_INTERPRETATION: { layer: 'interpretation', tier: 'proposed', caveat: true,
    subtypes: ['philosophical_reading', 'proposed_synthesis'] },
  MOTIF: { layer: 'myth', tier: 'mythic', caveat: false,
    subtypes: ['symbolic_echo', 'artistic_inspiration'] },
};

// Strongest first. A route takes the weakest tier it contains.
export const TIERS = ['documented', 'comparative', 'proposed', 'mythic'];

// Editorial standing (acceptance) and evidential checking (verification) are separate axes.
export const STATUS = ['CANON', 'WORKING', 'OPEN_QUESTION'];
export const VERIFICATION = ['source', 'partial', 'unchecked'];

export const DATE_PRECISION = ['day', 'month', 'year', 'approximate', 'unknown'];

export const CONTRIBUTOR_AS = ['author', 'human', 'ai', 'collective', 'predecessor'];
export const CONTRIBUTOR_BASIS = ['public_role', 'consent', 'author_statement'];

export const SOURCE_KINDS = ['project-page', 'repository', 'paper', 'record', 'author-statement', 'dataset', 'reference'];

// Spatial grammar primitives a chamber may choose. Exceptional chambers may set "custom".
export const GRAMMARS = ['knot', 'triad', 'nested', 'asymmetric', 'network', 'lineage', 'gateway', 'custom'];

export const ID = /^[a-z0-9][a-z0-9-]*$/;
