"""The air in the room. Every set has some: it lifts the far wall off the black, sets the puppets apart from it and carries the room's colour.
Done from the distance of each point, after the light has been counted, so a small piece photographed again matches the picture around it."""
import bpy
# colour of the air, how much of it there is at the far end, where it starts, how deep it goes, and how much stray light the room has
AIR = dict(cutaway=((.012, .014, .022), .30, 3.0, 5.0, 2.0), stairwell=((.030, .036, .060), .40, 1.6, 7.0, 2.4), gallery=((.040, .030, .022), .20, 2.0, 5.0, 2.0), forecourt=((.36, .22, .20), .22, 7.0, 26., 1.4),
    lobby=((.044, .052, .038), .34, 1.6, 7.5, 2.6), lobbydark=((.026, .046, .088), .55, 1.2, 7.0, 3.2), lobbydawn=((.30, .17, .13), .13, 2.0, 8.0, 1.6), corridor=((.030, .072, .046), .55, 1.6, 9.0, 2.6), corridor4=((.070, .056, .100), .52, 1.6, 9.5, 3.0), lift=((.050, .056, .036), .30, 2.0, 6.0, 2.4), cabin=((.060, .058, .034), .22, 1.4, 3.6, 2.0),
    bedroom=((.030, .044, .074), .38, 1.4, 5.5, 2.8), underbed=((.020, .024, .036), .35, .8, 3.0, 3.0), nursery=((.048, .046, .062), .34, 1.4, 5.5, 2.6), ballroom=((.080, .036, .064), .44, 1.8, 8.0, 3.0), dining=((.085, .052, .022), .36, 1.8, 6.5, 2.4), spa=((.030, .115, .108), .38, 1.4, 7.5, 2.6), laundry=((.070, .086, .072), .46, 1.6, 6.0, 2.4), penthouse=((.040, .056, .056), .40, 1.8, 7.5, 2.8),
    van=((.42, .23, .17), .16, 2.0, 16., 1.6), vanout=((.42, .23, .17), .24, 3.5, 18., 1.6), car=((.42, .23, .17), .24, 3.5, 18., 1.6), outside=((.040, .062, .100), .30, 7.0, 22., 1.6), shore=((.55, .27, .15), .26, 5.0, 30., 1.4))
# how much longer some sets are exposed: the dark ones have to be read on a phone in daylight
OPEN = dict(bedroom=.42, nursery=.30, corridor4=.36, underbed=.40, ballroom=.28, lift=.18, dining=.16, laundry=.12, lobbydark=.20, penthouse=.10, corridor=.08, lobby=.08, spa=.08)
def finish(sh):
    if not bpy.context.scene.get('combed'): # sorting the fibres is most of the wait before every photograph: a few millimetres need no bend, and fewer, slightly thicker ones look the same
        bpy.context.scene['combed'] = 1
        for p in bpy.data.particles: p.render_step = 0; p.count = int(p.count * .6); p.root_radius *= 1.3; p.tip_radius *= 1.3
    col, k, start, depth, stray = AIR.get(sh if isinstance(sh, str) else sh.place['name'], ((.05, .05, .05), .25, 2., 8., 2.)); sc = bpy.context.scene; sc.view_settings.exposure = OPEN.get(sh if isinstance(sh, str) else sh.place['name'], 0); w = sc.world; m = w.mist_settings; m.start, m.depth, m.falloff = start, depth, 'LINEAR'; bpy.context.view_layer.use_pass_mist = True
    if not w.get('stray'): w['stray'] = 1; w.node_tree.nodes['Background'].inputs[1].default_value = stray
    sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear(); N = nt.nodes.new; r = N('CompositorNodeRLayers'); mu = N('CompositorNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = k; mx = N('CompositorNodeMixRGB'); mx.inputs[2].default_value = (*col, 1); out = N('CompositorNodeComposite')
    nt.links.new(r.outputs['Mist'], mu.inputs[0]); nt.links.new(mu.outputs[0], mx.inputs[0]); nt.links.new(r.outputs['Image'], mx.inputs[1]); nt.links.new(mx.outputs[0], out.inputs[0])
