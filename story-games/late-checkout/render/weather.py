"""What is outside: painted skies with real clouds in them, and rain running down the glass. Every sky glows by itself; it is a backdrop.
The strength of the glow stays a plain number on the shader, so that lightning can turn it up."""
import craft as K
def _place(g, axis, hz, span):
    """(sideways, height above the horizon 0..1) on a backdrop that faces the camera: axis is the one that runs sideways."""
    s = g.n('SeparateXYZ', {'Vector': g.P}).outputs; return s['XY'.index(axis)], g.math('DIVIDE', g.math('SUBTRACT', s[2], hz), span)
def _clouds(g, x, t, span, scale, seed, detail=9, near=.22, shift=(0, 0)):
    """Layers of cloud that get thinner and flatter towards the horizon, as a real ceiling of cloud does."""
    M = g.math; pt = M('ADD', M('MAXIMUM', t, 0), near); u = M('ADD', M('DIVIDE', M('MULTIPLY', x, scale / span), pt), shift[0]); v = M('ADD', M('DIVIDE', -scale * .9, pt), shift[1]); at = g.n('CombineXYZ', {'X': u, 'Y': v, 'Z': seed}).outputs[0]
    return g.noise(1., detail, .58, at=at, dist=.35)
def dawn(axis='X', hz=0., span=5., sun=None, strength=1., scale=.62, seed=3.1, cover=.50, R=1.):
    """First light: a hot line along the sea, plum higher up, and torn cloud lit from underneath. sun: (sideways, height above the horizon, in metres)."""
    g = K.G('sky'); M = g.math; x, t = _place(g, axis, hz, span); c = g.ramp(M('ADD', t, M('MULTIPLY', M('SUBTRACT', g.noise(.5, 3), .5), .06)), (0, (1.0, .43, .13)), (.10, (1.0, .36, .16)), (.26, (.74, .25, .22)), (.48, (.30, .19, .33)), (.72, (.12, .14, .30)), (1., (.045, .075, .19)))
    if sun: rd = M('DIVIDE', g.vec('LENGTH', g.n('CombineXYZ', {'X': M('SUBTRACT', x, sun[0]), 'Y': M('SUBTRACT', M('MULTIPLY', t, span), sun[1])}).outputs[0]), R); d = g.vec('LENGTH', g.n('CombineXYZ', {'X': M('SUBTRACT', x, sun[0]), 'Y': M('MULTIPLY', M('SUBTRACT', M('MULTIPLY', t, span), sun[1]), 1.35)}).outputs[0]); d = M('DIVIDE', d, R); halo = M('POWER', M('DIVIDE', 1., M('ADD', 1., M('MULTIPLY', d, .55))), 2.6); c = g.mix(c, (1.0, .56, .20), M('MULTIPLY', halo, .9))
    else: halo = 0
    a, b = _clouds(g, x, t, span, scale, seed), _clouds(g, x, t, span, scale, seed, shift=(0, .16)); lit = g.ramp(M('SUBTRACT', b, a), (-.10, 0.) if False else (0, 0.), (.11, 1.)); body = g.ramp(a, (cover - .02, 0.), (cover + .17, 1.)); low = g.ramp(t, (0, 1.), (.55, 0.))
    dark = g.mix((.075, .060, .125), (.42, .13, .12), low); hot = g.mix((.62, .25, .27), (1.0, .47, .17), low); cl = g.mix(dark, hot, M('MULTIPLY', lit, .92)); cl = g.mix(cl, (1.0, .60, .26), M('MULTIPLY', halo, .55)) if sun else cl; c = g.mix(c, cl, M('MULTIPLY', body, g.ramp(t, (.015, 0.), (.10, .93))))
    streak = g.noise(1., 6, .6, at=g.n('CombineXYZ', {'X': M('MULTIPLY', x, .9 / span), 'Y': M('MULTIPLY', t, 26.), 'Z': seed + 4}).outputs[0]); c = g.mix(c, (.36, .13, .17), M('MULTIPLY', g.ramp(streak, (.55, 0.), (.68, .75)), g.ramp(t, (.015, 0.), (.05, 1.), (.20, .6), (.34, 0.))))
    if sun: c = g.mix(c, (6.0, 3.3, 1.25), g.ramp(rd, (.95, 1.), (1.0, 0.)))
    g.set(Base_Color=(0, 0, 0), Roughness=1., Specular_IOR_Level=0., Emission_Color=c, Emission_Strength=strength); return g.m
def night(axis='X', hz=0., span=5., strength=1., scale=.55, seed=1.7, name='sky', lift=1., moon=None):
    """A storm with something bright a long way behind it."""
    g = K.G(name); M = g.math; x, t = _place(g, axis, hz, span); k = lambda *c: tuple(v * lift for v in c); a, b = _clouds(g, x, t, span, scale, seed, 10), _clouds(g, x, t, span, scale, seed, 10, shift=(.06, .20)); lit = g.ramp(M('SUBTRACT', b, a), (0, 0.), (.15, 1.)); thin = g.ramp(a, (.34, 1.), (.56, 0.)); glow = g.ramp(t, (0, 1.), (.5, .35), (1., .15))
    c = g.mix(k(.010, .017, .036), k(.060, .105, .185), M('MULTIPLY', lit, .85)); c = g.mix(c, k(.13, .21, .33), M('MULTIPLY', thin, glow)); c = g.mix(k(.085, .125, .175), c, g.ramp(t, (0, .25), (.16, 1.)))
    if moon: d = g.vec('LENGTH', g.n('CombineXYZ', {'X': M('SUBTRACT', x, moon[0]), 'Y': M('SUBTRACT', M('MULTIPLY', t, span), moon[1])}).outputs[0]); c = g.mix(c, k(.34, .44, .56), M('MULTIPLY', M('POWER', M('DIVIDE', 1., M('ADD', 1., M('MULTIPLY', d, 1.3))), 3.), g.ramp(a, (.40, 1.), (.66, .25))))
    g.set(Base_Color=(0, 0, 0), Roughness=1., Specular_IOR_Level=0., Emission_Color=c, Emission_Strength=strength); return g.m
def wet(g, axis='X', k=1.):
    """Rain on a window: beads, and the crooked tracks they leave on the way down. Returns a height."""
    M = g.math; s = g.n('SeparateXYZ', {'Vector': g.P}).outputs; u = M('ADD', s['XY'.index(axis)], M('MULTIPLY', M('SUBTRACT', g.noise(5, 3), .5), .055)); cell = g.n('CombineXYZ', {'X': M('MULTIPLY', u, 17 * k), 'Y': M('MULTIPLY', s[2], 1.5 * k), 'Z': 2.}).outputs[0]
    run = g.n('TexVoronoi', {'Vector': cell, 'Scale': 1.}).outputs['Distance']; run = g.ramp(run, (.05, 1.), (.17, 0.)); bead = g.ramp(g.n('TexVoronoi', {'Vector': g.P, 'Scale': 46 * k}).outputs['Distance'], (.10, 1.), (.34, 0.)); some = g.ramp(g.noise(9 * k, 3), (.46, 0.), (.60, 1.)); return M('MAXIMUM', M('MULTIPLY', bead, some), run)
def window(axis='X', hz=-.9, span=2.4, strength=1., seed=1.7, lift=1.6):
    """Glass and the weather behind it in one: each drop shows a little of the sky from somewhere else."""
    m = night(axis, hz, span, strength, .50, seed, 'pane', lift); nt = m.node_tree; g = K.G.__new__(K.G); g.m, g.nt, g.b = m, nt, nt.nodes['Principled BSDF']; g.P = g.n('TexCoord').outputs['Object']; h = wet(g, axis); c = g.b.inputs['Emission Color'].links[0].from_socket; edge = g.math('SUBTRACT', h, g.math('MULTIPLY', h, h)); c = g.mix(c, tuple(v * lift for v in (.020, .034, .060)), g.math('MULTIPLY', edge, 2.6)); c = g.mix(c, tuple(v * lift for v in (.17, .27, .40)), g.ramp(h, (.80, 0.), (1., .75))); g.set(Emission_Color=c, Base_Color=(.02, .05, .09), Roughness=.07, Specular_IOR_Level=.6); g.bump(h, .7, .006); return m
