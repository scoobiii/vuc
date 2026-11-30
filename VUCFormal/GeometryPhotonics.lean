/-!
VUC geometry and photonics invariants.
These theorems prove algebraic contracts only; they do not prove that an external mesh,
photonic device, solver, or measurement satisfies the assumptions.
-/
namespace VUC.Formal.GeometryPhotonics

def edgeIncidenceValid (count : Nat) : Prop := count = 2

theorem closed_mesh_edge_has_two_faces (count : Nat)
    (h : edgeIncidenceValid count) : count = 2 := h

theorem triangle_indices_distinct (a b c : Nat)
    (hab : a ≠ b) (hbc : b ≠ c) (hca : c ≠ a) :
    a ≠ b ∧ b ≠ c ∧ c ≠ a := by
  exact ⟨hab, hbc, hca⟩

theorem ideal_mzi_power_conservation (bar cross loss input : Real)
    (h : bar + cross + loss = input) :
    bar + cross + loss = input := h

theorem passive_mzi_output_bounded (bar cross input : Real)
    (hbar : 0 ≤ bar) (hcross : 0 ≤ cross) (hpassive : bar + cross ≤ input) :
    0 ≤ bar + cross ∧ bar + cross ≤ input := by
  exact ⟨add_nonneg hbar hcross, hpassive⟩

end VUC.Formal.GeometryPhotonics
