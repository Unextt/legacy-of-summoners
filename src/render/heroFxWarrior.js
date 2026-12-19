// Hero scene VFX only. Palette references are the tiles actually used by skillArt.
// IDs are presentation keys, never combat rules; a secondary needs its own confirmed result.
const heroFxWarrior = {
  // Common Warrior path (basic skill sheet, then legend atlas 3:2).
  cleave:             {family:'slash', color:'#FCA93D', target:'enemy'}, // incandescent blade edge
  onslaught:          {family:'burst', color:'#FEDD72', target:'enemy'}, // crown of rising blades

  // Guardian. The starter shield has a molten seam; later shields are blue, not red.
  bastion:            {family:'ward',  color:'#FF7734', target:'hero'},  // 3:32
  legend_guardian_1:  {family:'slash', color:'#EEB359', target:'enemy',
                       secondary:{family:'ward', color:'#D68A54', target:'hero'}},  // 2:3 retaliate + shield
  legend_guardian_2:  {family:'ward',  color:'#319ADC', target:'hero'},  // 3:22 rock armor
  legend_guardian_3:  {family:'ward',  color:'#94DBFE', target:'hero',
                       secondary:{family:'burst', color:'#5292E4', target:'enemy'}}, // 3:7 shield + strike

  // Ravager. Frenzy is a real blow (not a self buff); Execute does not guarantee a kill.
  frenzy:             {family:'burst', color:'#F8491E', target:'enemy'}, // 3:25 demonic flare
  legend_ravager_1:   {family:'slash', color:'#F97D68', target:'enemy'}, // 2:1 rushing cut
  legend_ravager_2:   {family:'slash', color:'#DE3020', target:'enemy',
                       secondary:{family:'drain', color:'#FB7556', target:'hero'}}, // 2:4 blood return only if healed
  legend_ravager_3:   {family:'burst', color:'#F9AD47', target:'enemy'}, // 2:2 axe impact, not fire damage

  // Assassin. Venom is green, but the effect below depicts the strike, not a fictional poison stack.
  sig_assassin:       {family:'slash', color:'#C673E2', target:'enemy'}, // 2:11 knife edge
  legend_assassin_1:  {family:'slash', color:'#8E4EBB', target:'enemy'}, // 2:12 shadow pass
  legend_assassin_2:  {family:'curse', color:'#92E552', target:'enemy'}, // 2:16 venom-colored seal over impact (bleed)
  legend_assassin_3:  {family:'burst', color:'#C05FF3', target:'enemy'}, // 3:27 concentrated finishing blow

  // Templar. Reflected Light spends no shield and grants none: the extra strike needs an existing shield.
  sig_templar:        {family:'ward',  color:'#FCDC9A', target:'hero'},  // 3:44 winged sword
  legend_templar_1:   {family:'ward',  color:'#FCCB63', target:'hero',
                       secondary:{family:'heal', color:'#F6DAA6', target:'hero'}}, // 3:29 shield and actual recovery
  legend_templar_2:   {family:'bolt',  color:'#FEC344', target:'enemy'}, // 3:16 light from an open palm
  legend_templar_3:   {family:'burst', color:'#FCE459', target:'enemy',
                       secondary:{family:'ward', color:'#E8BA58', target:'hero'}}, // 2:50 swords of judgment + shield

  // Ranger. The bright glyph on the aimed-shot tile is amber against forest green.
  sig_ranger:         {family:'bolt',  color:'#FDD85C', target:'enemy'}, // 3:10 sunlit volley
  legend_ranger_1:    {family:'bolt',  color:'#CAA863', target:'enemy'}, // 2:18 single aimed shot
  legend_ranger_2:    {family:'curse', color:'#6BB423', target:'enemy'}, // 3:35 closing briars, no freeze/stun
  legend_ranger_3:    {family:'burst', color:'#FCE8AB', target:'enemy'}  // 2:19 arrow shower
};
