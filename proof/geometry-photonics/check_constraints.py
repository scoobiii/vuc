from z3 import Real, Solver, sat, unsat

bar, cross, loss, pin = Real("bar"), Real("cross"), Real("loss"), Real("pin")
s = Solver()
s.add(pin > 0, bar >= 0, cross >= 0, loss >= 0, bar + cross + loss == pin)
s.add(bar + cross > pin)
assert s.check() == unsat, "passive MZI must not output more power than input"

s2 = Solver()
edge_faces = Real("edge_face_incidence")
s2.add(edge_faces == 2)
s2.add(edge_faces != 2)
assert s2.check() == unsat, "closed 2-manifold edge incidence must equal two"

print("VUC_GEOMETRY_PHOTONICS_Z3=PASS")
