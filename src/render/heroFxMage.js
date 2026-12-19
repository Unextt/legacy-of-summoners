// Hero spell art, not rules. Private visual catalog: spell ID -> in-scene silhouette and real icon accent.
// arcane: original embedded skill sheet (column 6/row 1); other comments are assets/legend/atlas-{sheet}:{tile}.
// A secondary is eligible only when its own combat outcome actually happens. No trigger on button press.
const heroFxMage = {
  arcane:           {family:'burst', color:'#4886F3', target:'enemy'}, // Blue, forked rune discharge.
  astral:           {family:'bolt',  color:'#DF83F9', target:'enemy'}, // 1:41 luminous magenta spiral.
  calamity:         {family:'burst', color:'#8A3DDD', target:'enemy'}, // 2:45 violet gate collapses at the foe.
  renewal:          {family:'heal',  color:'#59C50A', target:'hero',secondary:{family:'mana', color:'#B2E838', target:'hero'}}, // 3:26 green cross, not an attack.
  sig_pyro:         {family:'bolt',  color:'#ED8011', target:'enemy'}, // 1:10 hot meteor; the travelling effect is the impact, not a DoT tick.
  sig_frostseer:    {family:'frost', color:'#79C9FB', target:'enemy'}, // 1:2 snowflake seal.
  sig_bloodsage:    {family:'drain', color:'#E1452E', target:'enemy',secondary:{family:'heal', color:'#FFC0A1', target:'hero'}}, // 2:15 vermilion siphon returns from the enemy.

  legend_chaos_1:   {family:'curse', color:'#A432DF', target:'enemy'}, // 3:1 weakening mark, not a projectile.
  legend_chaos_2:   {family:'burst', color:'#D388D8', target:'enemy',secondary:{family:'mana', color:'#8E42B7', target:'hero'}}, // 2:42 mauve rift and mana refund.
  legend_chaos_3:   {family:'burn',  color:'#AC40D4', target:'enemy'}, // 3:47 violet corona: damage + burn, not a fire-colored class override.

  legend_oracle_1:  {family:'ward',  color:'#F0A92B', target:'hero',secondary:{family:'mana', color:'#FFF15C', target:'hero'}}, // 1:42 gold hourglass. Ally-only shield, no hit.
  legend_oracle_2:  {family:'bolt',  color:'#2DDFEC', target:'enemy',secondary:{family:'mana', color:'#007EA9', target:'hero'}}, // 1:38 cyan droplet; magic hit and mana return.
  legend_oracle_3:  {family:'heal',  color:'#F0C13D', target:'hero',secondary:{family:'ward', color:'#EEA837', target:'hero'}}, // 3:31 golden wings/shield; heal color deliberately not generic green.

  legend_pyro_1:    {family:'burn',  color:'#FFCC33', target:'enemy'}, // 1:1 bright ember ignites the target.
  legend_pyro_2:    {family:'burn',  color:'#E97400', target:'enemy'}, // 2:34 orange phoenix vortex; no extra detonation implied.
  legend_pyro_3:    {family:'burst', color:'#FFB422', target:'enemy'}, // 3:23 sun bursts into hot flecks.
  legend_frostseer_1:{family:'bolt', color:'#1BA8CF', target:'enemy'}, // 1:8 a narrow cyan shard flies at the foe.
  legend_frostseer_2:{family:'frost',color:'#ABE5FF', target:'enemy'}, // 3:46 icy restraining hand; flash belongs to actual control, not the HUD.
  legend_frostseer_3:{family:'burst',color:'#2D96CD', target:'enemy'}, // 2:6 blue ice breaks into facets.
  legend_bloodsage_1:{family:'drain',color:'#AA0309', target:'enemy',secondary:{family:'heal',color:'#BF3F53',target:'hero'}}, // 1:22 deep red drop; don't show healing at full HP.
  legend_bloodsage_2:{family:'burn', color:'#E4637A', target:'enemy'}, // 2:44 rose-red ritual orb; burning damage, never a self-heal.
  legend_bloodsage_3:{family:'drain',color:'#EE5D72', target:'enemy',secondary:{family:'heal',color:'#C00D0A',target:'hero'}} // 3:42 crimson blood orb with pale scarlet filaments.
};
