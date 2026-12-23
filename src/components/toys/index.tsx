"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { ToyId } from "@/data/types";

/** Each simulation is its own file, so a page loads only the one it shows. */
const toys: Record<ToyId, ComponentType> = {
  cluster: dynamic(() => import("./cluster-toy").then((module) => module.ClusterToy)),
  kafka: dynamic(() => import("./kafka-toy").then((module) => module.KafkaToy)),
  docker: dynamic(() => import("./docker-toy").then((module) => module.DockerToy)),
  git: dynamic(() => import("./git-toy").then((module) => module.GitToy)),
  sql: dynamic(() => import("./sql-toy").then((module) => module.SqlToy)),
  iam: dynamic(() => import("./iam-toy").then((module) => module.IamToy)),
  spring: dynamic(() => import("./spring-toy").then((module) => module.SpringToy)),
  jvm: dynamic(() => import("./jvm-toy").then((module) => module.JvmToy)),
};

export function ToyBox({ id }: { id: ToyId }) {
  const Chosen = toys[id];
  return <Chosen />;
}
