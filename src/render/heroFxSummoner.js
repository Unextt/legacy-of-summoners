// Display-only: the same five saved skill IDs have different mechanics AND icons by race.
// Palettes follow the combat bar's DEV_ART tiles (src/ui/inventory.js); e.g. Wild's
// physically striking wolf is ice blue, while Dawn's heal actually uses a green icon.
const heroFxRace = {
  shadow: {
    bolt:  {family:'bolt',  color:'#B86AFF',target:'enemy'}, // SA03-35, keep the approved violet projectile
    drain: {family:'drain', color:'#EF5040',target:'hero'},  // SA03-41 blood drop
    curse: {family:'curse', color:'#BD64E8',target:'enemy'}, // SA03-16 marked hood
    ward:  {family:'ward',  color:'#69B5EC',target:'hero'},  // SA03-15 blue cloak
    stun:  {family:'burst', color:'#6DD4F2',target:'enemy'}  // SA03-40 breaking chain
  },
  dawn: {
    bolt:  {family:'burst', color:'#FFD753',target:'enemy'}, // SA03-36 star of light
    drain: {family:'heal',  color:'#9CEB54',target:'hero',
            secondary:{family:'bolt',color:'#DCEF8A',target:'enemy'}}, // SA03-33 healing light
    curse: {family:'curse', color:'#F7BE51',target:'enemy'}, // SA03-09 golden seal
    ward:  {family:'ward',  color:'#52BAF3',target:'hero'},  // SA03-11 azure lion shield
    stun:  {family:'burst', color:'#89DDF7',target:'enemy'}  // SA03-47 blinded eye
  },
  wild: {
    bolt:  {family:'slash', color:'#65C5EF',target:'enemy'}, // SA03-22 spectral wolf
    drain: {family:'heal',  color:'#8CE44C',target:'hero',
            secondary:{family:'slash',color:'#BDEB65',target:'enemy'}}, // SA03-17 heart; actual heal plus physical strike
    curse: {family:'curse', color:'#9DDE58',target:'enemy'}, // SA03-08 poisonous thorns
    ward:  {family:'ward',  color:'#CBB45A',target:'hero'},  // SA03-25 bark/gold guardian
    stun:  {family:'curse', color:'#C077DC',target:'enemy'}  // SA03-18 violet entangling links
  }
};

// Legend references are sheet:index, matching the 10×5 crop in skillArt/legendActiveArt.
// Secondary profiles describe independent combat results, not guaranteed flourishes.
const heroFxSummoner = {
  ...heroFxRace.shadow,
  bond:            {family:'link',  color:'#8C83F4',target:'pet'},   // base sprite: two linked silhouettes
  huntcall:        {family:'slash', color:'#A1CCF5',target:'enemy',
                    secondary:{family:'link',color:'#83ACE3',target:'pet'}},   // 2:36 blue wolf, attack + bond
  spiritward:      {family:'ward',  color:'#9EBFFF',target:'hero',
                    secondary:{family:'heal',color:'#CEDDFF',target:'hero'}},  // 1:33 pale blue wings, shield + heal
  sig_dragonmaster:{family:'burst', color:'#6CD5BD',target:'enemy'}, // 1:50 jade dragon; pet hit, not guaranteed fire
  sig_wardenpet:   {family:'heal',  color:'#72D6F6',target:'hero'},  // 2:37 spirit stag; heals hero, not pet HP
  sig_soulbinder:  {family:'link',  color:'#C486DE',target:'pet'},   // 2:29 violet spirit; strengthens companion
  pack:            {family:'slash', color:'#ED7984',target:'enemy'}, // 1:14 crimson pack

  legend_beast_1: {family:'link',color:'#80DA73',target:'pet'},      // 1:13 green paw; no enemy damage
  legend_beast_2: {family:'burst',color:'#76B6F1',target:'enemy'},  // 3:24 charging blue spectral pack
  legend_beast_3: {family:'slash',color:'#84CEF2',target:'enemy',
                   secondary:{family:'link',color:'#62A7E4',target:'pet'}}, // 1:12 fangs; hit + bond

  legend_spirit_1: {family:'heal',color:'#AEDE58',target:'hero'},   // 1:35 seedling
  legend_spirit_2: {family:'ward',color:'#F4C264',target:'hero',
                    secondary:{family:'curse',color:'#DEA447',target:'enemy'}}, // 2:22 domed silhouettes, ward + weakness
  legend_spirit_3: {family:'heal',color:'#E8C697',target:'hero',
                    secondary:{family:'ward',color:'#FFE4AF',target:'hero'}}, // 1:36 sunlit wings

  legend_dragonmaster_1: {family:'burn',color:'#F8C365',target:'enemy'}, // 1:11 short gold brand
  legend_dragonmaster_2: {family:'burn',color:'#CE83E7',target:'enemy'}, // 2:40 violet breath
  legend_dragonmaster_3: {family:'bolt',color:'#7BC8F6',target:'enemy',
                          secondary:{family:'ward',color:'#A8DDF8',target:'hero'}}, // 3:50 blue breath; hit + actual shield

  legend_wardenpet_1: {family:'slash',color:'#DB586C',target:'enemy'}, // 3:18 crimson banner
  legend_wardenpet_2: {family:'ward',color:'#629CEC',target:'hero'},   // 3:15 blue shell; also gives pack ward
  legend_wardenpet_3: {family:'heal',color:'#90D5E8',target:'hero',
                       secondary:{family:'slash',color:'#76BDDE',target:'enemy'}}, // 2:38 spectral beast, heal + pet strike

  legend_soulbinder_1: {family:'link',color:'#E8B27B',target:'pet'},  // 1:47 two hands meeting
  legend_soulbinder_2: {family:'ward',color:'#C77DEC',target:'hero',
                        secondary:{family:'heal',color:'#DEA1F0',target:'hero'}}, // 3:30 bound spirit
  legend_soulbinder_3: {family:'burst',color:'#B888D2',target:'enemy'} // 2:28 connected spirits; one magic + summoned pet hits
};
