import type { Metadata } from "next";
import { Suspense } from "react";
import { EditorGate } from "@/components/EditorGate";
import { EditRecipe } from "@/components/EditRecipe";

export const metadata: Metadata = { title: "Edit recipe" };

export default function Page() {
  return (
    <div className="wrap">
      <EditorGate>
        <Suspense>
          <EditRecipe />
        </Suspense>
      </EditorGate>
    </div>
  );
}
