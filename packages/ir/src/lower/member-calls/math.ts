import { isIntegerMathKind, isRectMathKind, mathContainer } from "../../helpers/math.ts";
import { isNumeric } from "../../helpers/type-utils.ts";
import { NO_CONTAINER } from "../../types.ts";
import { UnsupportedError } from "@gd2js/common";
import type { IrExpression, IrMathKind } from "../../types.ts";
import type { ResolvedType } from "../state.ts";
import type { SourceSpan } from "@gd2js/common";
export function memberCallMath(
  object: IrExpression,
  method: string,
  args: readonly IrExpression[],
  span: SourceSpan,
): ResolvedType | undefined {
    if (object.type === "math") {
      const kind = object.container.mathKind;
      if (kind === undefined) {
        throw new UnsupportedError("math type is missing its kind", span);
      }
      const returnsSelf: ResolvedType = { type: "math", container: mathContainer(kind) };
      const expectCount = (count: number): void => {
        if (args.length !== count) {
          throw new UnsupportedError(`math value ${method} expects ${String(count)} arguments`, span);
        }
      };
      const expectSameKind = (index: number): void => {
        const argument = args[index];
        if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== kind) {
          throw new UnsupportedError(`math value ${method} expects a ${kind} argument`, span);
        }
      };
      const expectInt = (index: number): void => {
        if (args[index]?.type !== "int") {
          throw new UnsupportedError(`math value ${method} expects an int argument`, span);
        }
      };
      if (kind === "color") {
        const expectColor = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "color") {
            throw new UnsupportedError(`Color method ${method} expects a Color argument`, span);
          }
        };
        const expectNumeric = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || !isNumeric(argument.type)) {
            throw new UnsupportedError(`Color method ${method} expects a numeric argument`, span);
          }
        };
        switch (method) {
          case "inverted":
          case "srgb_to_linear":
          case "linear_to_srgb":
            expectCount(0);
            return returnsSelf;
          case "is_equal_approx":
            expectCount(1);
            expectColor(0);
            return { type: "bool", container: NO_CONTAINER };
          case "to_rgba32":
          case "to_argb32":
          case "to_abgr32":
          case "to_rgba64":
          case "to_argb64":
          case "to_abgr64":
            expectCount(0);
            return { type: "int", container: NO_CONTAINER };
          case "get_luminance":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "blend":
            expectCount(1);
            expectColor(0);
            return returnsSelf;
          case "lerp":
            expectCount(2);
            expectColor(0);
            expectNumeric(1);
            return returnsSelf;
          case "lightened":
          case "darkened":
            expectCount(1);
            expectNumeric(0);
            return returnsSelf;
          case "clamp":
            if (args.length > 2) {
              throw new UnsupportedError("Color.clamp takes zero, one or two Color arguments", span);
            }
            if (args[0] !== undefined) expectColor(0);
            if (args[1] !== undefined) expectColor(1);
            return returnsSelf;
          case "to_html":
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "bool")) {
              throw new UnsupportedError("Color.to_html takes an optional bool", span);
            }
            return { type: "string", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`Color method '${method}' is outside P13g`, span);
        }
      }
      if (kind === "plane") {
        const expectPoint = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector3") {
            throw new UnsupportedError(`Plane method ${method} expects a Vector3 argument`, span);
          }
        };
        switch (method) {
          case "distance_to":
            expectCount(1);
            expectPoint(0);
            return { type: "float", container: NO_CONTAINER };
          case "get_center":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "has_point":
            if (args.length < 1 || args.length > 2) {
              throw new UnsupportedError("Plane.has_point expects a Vector3 and an optional float tolerance", span);
            }
            expectPoint(0);
            if (args[1] !== undefined && !isNumeric(args[1].type)) {
              throw new UnsupportedError("Plane.has_point tolerance must be numeric", span);
            }
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx":
            expectCount(1);
            expectSameKind(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_point_over":
            expectCount(1);
            expectPoint(0);
            return { type: "bool", container: NO_CONTAINER };
          case "normalized":
            expectCount(0);
            return returnsSelf;
          case "project":
            expectCount(1);
            expectPoint(0);
            return { type: "math", container: mathContainer("vector3") };
          case "intersect_3":
            expectCount(2);
            expectSameKind(0);
            expectSameKind(1);
            return { type: "variant", container: NO_CONTAINER };
          case "intersects_ray":
          case "intersects_segment":
            expectCount(2);
            expectPoint(0);
            expectPoint(1);
            return { type: "variant", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`Plane method '${method}' is outside P17/P27`, span);
        }
      }
      if (kind === "quaternion") {
        const expectQuat = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "quaternion") {
            throw new UnsupportedError(`Quaternion method ${method} expects a Quaternion argument`, span);
          }
        };
        switch (method) {
          case "angle_to":
            expectCount(1);
            expectQuat(0);
            return { type: "float", container: NO_CONTAINER };
          case "dot":
            expectCount(1);
            expectQuat(0);
            return { type: "float", container: NO_CONTAINER };
          case "inverse":
          case "normalized":
            expectCount(0);
            return returnsSelf;
          case "length":
          case "length_squared":
          case "get_angle":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "is_normalized":
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx":
            expectCount(1);
            expectQuat(0);
            return { type: "bool", container: NO_CONTAINER };
          case "get_axis":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "get_euler":
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
              throw new UnsupportedError("Quaternion.get_euler expects an optional int Euler order", span);
            }
            return { type: "math", container: mathContainer("vector3") };
          case "slerp":
            if (args.length !== 2) {
              throw new UnsupportedError("Quaternion.slerp expects a Quaternion and a float weight", span);
            }
            expectQuat(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Quaternion.slerp expects a numeric weight", span);
            }
            return returnsSelf;
          case "log":
          case "exp":
            expectCount(0);
            return returnsSelf;
          case "slerpni":
            if (args.length !== 2) {
              throw new UnsupportedError("Quaternion.slerpni expects a Quaternion and a float weight", span);
            }
            expectQuat(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Quaternion.slerpni expects a numeric weight", span);
            }
            return returnsSelf;
          case "spherical_cubic_interpolate":
            if (args.length !== 4) {
              throw new UnsupportedError("Quaternion.spherical_cubic_interpolate expects three Quaternions and a float weight", span);
            }
            expectQuat(0);
            expectQuat(1);
            expectQuat(2);
            if (args[3] === undefined || !isNumeric(args[3].type)) {
              throw new UnsupportedError("Quaternion.spherical_cubic_interpolate expects a numeric weight", span);
            }
            return returnsSelf;
          case "spherical_cubic_interpolate_in_time":
            if (args.length !== 7) {
              throw new UnsupportedError(
                "Quaternion.spherical_cubic_interpolate_in_time expects three Quaternions and four numeric arguments",
                span,
              );
            }
            expectQuat(0);
            expectQuat(1);
            expectQuat(2);
            for (let index = 3; index < 7; index += 1) {
              const argument = args[index];
              if (argument === undefined || !isNumeric(argument.type)) {
                throw new UnsupportedError(
                  "Quaternion.spherical_cubic_interpolate_in_time expects numeric weights and times",
                  span,
                );
              }
            }
            return returnsSelf;
          default:
            throw new UnsupportedError(`Quaternion method '${method}' is outside P17/P25`, span);
        }
      }
      if (kind === "transform2d") {
        const expectTransform = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "transform2d") {
            throw new UnsupportedError(`Transform2D method ${method} expects a Transform2D argument`, span);
          }
        };
        const expectVector2 = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector2") {
            throw new UnsupportedError(`Transform2D method ${method} expects a Vector2 argument`, span);
          }
        };
        const expectNumeric = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || !isNumeric(argument.type)) {
            throw new UnsupportedError(`Transform2D method ${method} expects a numeric argument`, span);
          }
        };
        const vector2: ResolvedType = { type: "math", container: mathContainer("vector2") };
        switch (method) {
          case "affine_inverse":
          case "inverse":
          case "orthonormalized":
            expectCount(0);
            return returnsSelf;
          case "basis_xform":
          case "basis_xform_inv":
            expectCount(1);
            expectVector2(0);
            return vector2;
          case "determinant":
          case "get_rotation":
          case "get_skew":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "get_origin":
          case "get_scale":
            expectCount(0);
            return vector2;
          case "is_conformal":
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx":
            expectCount(1);
            expectTransform(0);
            return { type: "bool", container: NO_CONTAINER };
          case "interpolate_with":
            if (args.length !== 2) {
              throw new UnsupportedError("Transform2D.interpolate_with expects a Transform2D and a numeric weight", span);
            }
            expectTransform(0);
            expectNumeric(1);
            return returnsSelf;
          case "looking_at":
            if (args.length > 1) {
              throw new UnsupportedError("Transform2D.looking_at expects an optional Vector2 target", span);
            }
            if (args[0] !== undefined) expectVector2(0);
            return returnsSelf;
          case "rotated":
          case "rotated_local":
            expectCount(1);
            expectNumeric(0);
            return returnsSelf;
          case "scaled":
          case "scaled_local":
          case "translated":
          case "translated_local":
            expectCount(1);
            expectVector2(0);
            return returnsSelf;
          default:
            throw new UnsupportedError(`Transform2D method '${method}' is outside Transform2D`, span);
        }
      }
      if (kind === "basis") {
        const expectVector3 = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector3") {
            throw new UnsupportedError(`Basis method ${method} expects a Vector3 argument`, span);
          }
        };
        switch (method) {
          case "determinant":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "transposed":
          case "inverse":
          case "orthonormalized":
            expectCount(0);
            return returnsSelf;
          case "get_scale":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "tdotx":
          case "tdoty":
          case "tdotz":
            expectCount(1);
            expectVector3(0);
            return { type: "float", container: NO_CONTAINER };
          case "get_euler":
            if (args.length > 1 || (args[0] !== undefined && args[0].type !== "int")) {
              throw new UnsupportedError("Basis.get_euler expects zero or one int order argument", span);
            }
            return { type: "math", container: mathContainer("vector3") };
          case "get_rotation_quaternion":
            expectCount(0);
            return { type: "math", container: mathContainer("quaternion") };
          case "slerp":
            if (args.length !== 2) {
              throw new UnsupportedError("Basis.slerp expects a Basis and a numeric weight", span);
            }
            if (args[0]?.type !== "math" || args[0].container.mathKind !== "basis") {
              throw new UnsupportedError("Basis.slerp expects a Basis argument", span);
            }
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Basis.slerp expects a numeric weight", span);
            }
            return returnsSelf;
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_equal_approx": {
            expectCount(1);
            const argument = args[0];
            if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "basis") {
              throw new UnsupportedError("Basis.is_equal_approx expects a Basis argument", span);
            }
            return { type: "bool", container: NO_CONTAINER };
          }
          case "scaled":
            expectCount(1);
            expectVector3(0);
            return returnsSelf;
          case "rotated":
            if (args.length !== 2) {
              throw new UnsupportedError("Basis.rotated expects a Vector3 axis and a numeric angle", span);
            }
            expectVector3(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Basis.rotated expects a numeric angle", span);
            }
            return returnsSelf;
          default:
            throw new UnsupportedError(`Basis method '${method}' is outside Basis`, span);
        }
      }
      if (kind === "transform3d") {
        const expectVector3 = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector3") {
            throw new UnsupportedError(`Transform3D method ${method} expects a Vector3 argument`, span);
          }
        };
        const expectTransform3D = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "transform3d") {
            throw new UnsupportedError(`Transform3D method ${method} expects a Transform3D argument`, span);
          }
        };
        switch (method) {
          case "inverse":
          case "affine_inverse":
          case "orthonormalized":
            expectCount(0);
            return returnsSelf;
          case "basis_xform":
          case "basis_xform_inv":
            expectCount(1);
            expectVector3(0);
            return { type: "math", container: mathContainer("vector3") };
          case "is_equal_approx":
            expectCount(1);
            expectTransform3D(0);
            return { type: "bool", container: NO_CONTAINER };
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "interpolate_with":
            if (args.length !== 2) {
              throw new UnsupportedError("Transform3D.interpolate_with expects a Transform3D and a numeric weight", span);
            }
            expectTransform3D(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Transform3D.interpolate_with expects a numeric weight", span);
            }
            return returnsSelf;
          case "looking_at":
            if (args.length < 1 || args.length > 3) {
              throw new UnsupportedError(
                "Transform3D.looking_at expects a Vector3 target, optional Vector3 up and optional bool",
                span,
              );
            }
            expectVector3(0);
            if (
              args[1] !== undefined &&
              (args[1].type !== "math" || args[1].container.mathKind !== "vector3")
            ) {
              throw new UnsupportedError("Transform3D.looking_at up must be a Vector3", span);
            }
            if (args[2] !== undefined && args[2].type !== "bool") {
              throw new UnsupportedError("Transform3D.looking_at use_model_front must be a bool", span);
            }
            return returnsSelf;
          case "rotated":
          case "rotated_local":
            if (args.length !== 2) {
              throw new UnsupportedError(`Transform3D.${method} expects a Vector3 axis and a numeric angle`, span);
            }
            expectVector3(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError(`Transform3D.${method} expects a numeric angle`, span);
            }
            return returnsSelf;
          case "scaled":
          case "scaled_local":
          case "translated":
          case "translated_local":
            expectCount(1);
            expectVector3(0);
            return returnsSelf;
          default:
            throw new UnsupportedError(`Transform3D method '${method}' is outside Transform3D`, span);
        }
      }
      if (kind === "aabb") {
        const expectVector3 = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector3") {
            throw new UnsupportedError(`AABB method ${method} expects a Vector3 argument`, span);
          }
        };
        const expectAabb = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "aabb") {
            throw new UnsupportedError(`AABB method ${method} expects an AABB argument`, span);
          }
        };
        switch (method) {
          case "abs":
            expectCount(0);
            return returnsSelf;
          case "get_center":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "get_volume":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "has_point":
            expectCount(1);
            expectVector3(0);
            return { type: "bool", container: NO_CONTAINER };
          case "encloses":
            expectCount(1);
            expectAabb(0);
            return { type: "bool", container: NO_CONTAINER };
          case "intersects":
            expectCount(1);
            expectAabb(0);
            return { type: "bool", container: NO_CONTAINER };
          case "merge":
            expectCount(1);
            expectAabb(0);
            return returnsSelf;
          case "intersection":
            expectCount(1);
            expectAabb(0);
            return returnsSelf;
          case "expand":
            expectCount(1);
            expectVector3(0);
            return returnsSelf;
          case "grow":
            expectCount(1);
            if (args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("AABB.grow expects a numeric amount", span);
            }
            return returnsSelf;
          case "is_equal_approx": {
            expectCount(1);
            const argument = args[0];
            if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "aabb") {
              throw new UnsupportedError("AABB.is_equal_approx expects an AABB argument", span);
            }
            return { type: "bool", container: NO_CONTAINER };
          }
          case "is_finite":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "has_volume":
          case "has_surface":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "get_support":
            expectCount(1);
            expectVector3(0);
            return { type: "math", container: mathContainer("vector3") };
          case "get_longest_axis":
          case "get_shortest_axis":
            expectCount(0);
            return { type: "math", container: mathContainer("vector3") };
          case "get_longest_axis_index":
          case "get_shortest_axis_index":
            expectCount(0);
            return { type: "int", container: NO_CONTAINER };
          case "get_longest_axis_size":
          case "get_shortest_axis_size":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "get_endpoint":
            expectCount(1);
            if (args[0]?.type !== "int") {
              throw new UnsupportedError("AABB.get_endpoint expects one int index", span);
            }
            return { type: "math", container: mathContainer("vector3") };
          case "intersects_ray":
          case "intersects_segment":
            expectCount(2);
            expectVector3(0);
            expectVector3(1);
            return { type: "variant", container: NO_CONTAINER };
          case "intersects_plane":
            expectCount(1);
            if (args[0]?.type !== "math" || args[0].container.mathKind !== "plane") {
              throw new UnsupportedError("AABB.intersects_plane expects a Plane argument", span);
            }
            return { type: "bool", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`AABB method '${method}' is outside AABB`, span);
        }
      }
      if (kind === "projection") {
        switch (method) {
          case "determinant":
          case "get_aspect":
          case "get_z_near":
          case "get_z_far":
          case "get_fov":
          case "get_lod_multiplier":
            expectCount(0);
            return { type: "float", container: NO_CONTAINER };
          case "is_orthogonal":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "get_viewport_half_extents":
            expectCount(0);
            return { type: "math", container: mathContainer("vector2") };
          case "get_pixels_per_meter":
            if (args.length !== 1 || args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("Projection.get_pixels_per_meter expects one numeric width", span);
            }
            return { type: "int", container: NO_CONTAINER };
          case "flipped_y":
            expectCount(0);
            return returnsSelf;
          case "jitter_offseted": {
            expectCount(1);
            const argument = args[0];
            if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== "vector2") {
              throw new UnsupportedError("Projection.jitter_offseted expects a Vector2 argument", span);
            }
            return returnsSelf;
          }
          case "get_far_plane_half_extents":
            expectCount(0);
            return { type: "math", container: mathContainer("vector2") };
          case "get_projection_plane":
            if (args.length !== 1 || args[0]?.type !== "int") {
              throw new UnsupportedError("Projection.get_projection_plane expects one int index", span);
            }
            return { type: "math", container: mathContainer("plane") };
          case "perspective_znear_adjusted":
            if (args.length !== 1 || args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("Projection.perspective_znear_adjusted expects one numeric z_near", span);
            }
            return returnsSelf;
          case "inverse":
            expectCount(0);
            return returnsSelf;
          default:
            throw new UnsupportedError(`Projection method '${method}' is outside Projection`, span);
        }
      }
      if (isRectMathKind(kind)) {
        const pointKind: IrMathKind = kind === "rect2" ? "vector2" : "vector2i";
        const pointLabel = kind === "rect2" ? "Vector2" : "Vector2i";
        const expectPoint = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || argument.type !== "math" || argument.container.mathKind !== pointKind) {
            throw new UnsupportedError(`Rect method ${method} expects a ${pointLabel} argument`, span);
          }
        };
        const expectNumeric = (index: number): void => {
          const argument = args[index];
          if (argument === undefined || !isNumeric(argument.type)) {
            throw new UnsupportedError(`Rect method ${method} expects a numeric argument`, span);
          }
        };
        switch (method) {
          case "abs":
            expectCount(0);
            return returnsSelf;
          case "get_area":
            expectCount(0);
            return { type: kind === "rect2" ? "float" : "int", container: NO_CONTAINER };
          case "get_center":
            expectCount(0);
            return { type: "math", container: mathContainer(pointKind) };
          case "has_area":
            expectCount(0);
            return { type: "bool", container: NO_CONTAINER };
          case "encloses":
            expectCount(1);
            expectSameKind(0);
            return { type: "bool", container: NO_CONTAINER };
          case "intersection":
          case "merge":
            expectCount(1);
            expectSameKind(0);
            return returnsSelf;
          case "expand":
            expectCount(1);
            expectPoint(0);
            return returnsSelf;
          case "has_point":
            expectCount(1);
            expectPoint(0);
            return { type: "bool", container: NO_CONTAINER };
          case "get_support":
            if (kind !== "rect2") {
              throw new UnsupportedError("Rect2.get_support is only supported on Rect2", span);
            }
            expectCount(1);
            expectPoint(0);
            return { type: "math", container: mathContainer("vector2") };
          case "grow":
            expectCount(1);
            expectNumeric(0);
            return returnsSelf;
          case "grow_individual":
            expectCount(4);
            expectNumeric(0);
            expectNumeric(1);
            expectNumeric(2);
            expectNumeric(3);
            return returnsSelf;
          case "grow_side":
            expectCount(2);
            expectInt(0);
            expectNumeric(1);
            return returnsSelf;
          case "intersects":
            if (kind === "rect2i") {
              expectCount(1);
              expectSameKind(0);
            } else {
              if (args.length < 1 || args.length > 2) {
                throw new UnsupportedError("Rect2.intersects expects a Rect2 and an optional bool", span);
              }
              expectSameKind(0);
              if (args[1] !== undefined && args[1].type !== "bool") {
                throw new UnsupportedError("Rect2.intersects optional include_borders must be bool", span);
              }
            }
            return { type: "bool", container: NO_CONTAINER };
          default:
            throw new UnsupportedError(`rect method '${method}' is outside P13f`, span);
        }
      }
      switch (method) {
        case "abs":
        case "sign":
          expectCount(0);
          return returnsSelf;
        case "length":
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "length_squared":
          expectCount(0);
          return { type: isIntegerMathKind(kind) ? "int" : "float", container: NO_CONTAINER };
        case "max_axis_index":
        case "min_axis_index":
          expectCount(0);
          return { type: "int", container: NO_CONTAINER };
        case "distance_to":
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "distance_squared_to":
          expectCount(1);
          expectSameKind(0);
          return { type: isIntegerMathKind(kind) ? "int" : "float", container: NO_CONTAINER };
        case "max":
        case "min":
        case "snapped":
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "clamp":
          expectCount(2);
          expectSameKind(0);
          expectSameKind(1);
          return returnsSelf;
        case "clampi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value clampi is only on integer vectors", span);
          }
          expectCount(2);
          expectInt(0);
          expectInt(1);
          return returnsSelf;
        case "mini":
        case "maxi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on integer vectors`, span);
          }
          expectCount(1);
          expectInt(0);
          return returnsSelf;
        case "snappedi":
          if (!isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value snappedi is only on integer vectors", span);
          }
          expectCount(1);
          expectInt(0);
          return returnsSelf;
        case "dot":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value dot is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "cross":
          if (kind === "vector2") {
            expectCount(1);
            expectSameKind(0);
            return { type: "float", container: NO_CONTAINER };
          }
          if (kind === "vector3") {
            expectCount(1);
            expectSameKind(0);
            return returnsSelf;
          }
          throw new UnsupportedError("cross is only supported on Vector2 and Vector3", span);
        case "normalized":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value normalized is only on float vectors", span);
          }
          expectCount(0);
          return returnsSelf;
        case "is_normalized":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value is_normalized is only on float vectors", span);
          }
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "is_equal_approx":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value is_equal_approx is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "bool", container: NO_CONTAINER };
        case "is_finite":
        case "is_zero_approx":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(0);
          return { type: "bool", container: NO_CONTAINER };
        case "lerp":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value lerp is only on float vectors", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value lerp expects a numeric weight", span);
          }
          return returnsSelf;
        case "clampf":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value clampf is only on float vectors", span);
          }
          expectCount(2);
          if (args[0] === undefined || !isNumeric(args[0].type) || args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value clampf expects two numeric bounds", span);
          }
          return returnsSelf;
        case "maxf":
        case "minf":
        case "snappedf":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(1);
          if (args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError(`math value ${method} expects a numeric argument`, span);
          }
          return returnsSelf;
        case "floor":
        case "ceil":
        case "round":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError(`math value ${method} is only on float vectors`, span);
          }
          expectCount(0);
          return returnsSelf;
        case "direction_to":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value direction_to is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "angle":
          if (kind !== "vector2") {
            throw new UnsupportedError("angle is only supported on Vector2", span);
          }
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "angle_to":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("angle_to is only supported on Vector2 and Vector3", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "angle_to_point":
          if (kind !== "vector2") {
            throw new UnsupportedError("angle_to_point is only supported on Vector2", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "float", container: NO_CONTAINER };
        case "aspect":
          if (kind !== "vector2") {
            throw new UnsupportedError("aspect is only supported on Vector2", span);
          }
          expectCount(0);
          return { type: "float", container: NO_CONTAINER };
        case "orthogonal":
          if (kind !== "vector2") {
            throw new UnsupportedError("orthogonal is only supported on Vector2", span);
          }
          expectCount(0);
          return returnsSelf;
        case "rotated":
          if (kind === "vector2") {
            expectCount(1);
            if (args[0] === undefined || !isNumeric(args[0].type)) {
              throw new UnsupportedError("Vector2.rotated expects a numeric angle", span);
            }
            return returnsSelf;
          }
          if (kind === "vector3") {
            expectCount(2);
            expectSameKind(0);
            if (args[1] === undefined || !isNumeric(args[1].type)) {
              throw new UnsupportedError("Vector3.rotated expects a Vector3 axis and a numeric angle", span);
            }
            return returnsSelf;
          }
          throw new UnsupportedError("rotated is only supported on Vector2 and Vector3", span);
        case "slerp":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("slerp is only supported on Vector2 and Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value slerp expects a numeric weight", span);
          }
          return returnsSelf;
        case "cubic_interpolate":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value cubic_interpolate is only on float vectors", span);
          }
          expectCount(4);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          if (args[3] === undefined || !isNumeric(args[3].type)) {
            throw new UnsupportedError("math value cubic_interpolate expects a numeric weight", span);
          }
          return returnsSelf;
        case "cubic_interpolate_in_time":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value cubic_interpolate_in_time is only on float vectors", span);
          }
          expectCount(7);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          for (let index = 3; index < 7; index += 1) {
            const argument = args[index];
            if (argument === undefined || !isNumeric(argument.type)) {
              throw new UnsupportedError("math value cubic_interpolate_in_time expects numeric weights and times", span);
            }
          }
          return returnsSelf;
        case "bezier_interpolate":
        case "bezier_derivative":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError(`${method} is only supported on Vector2 and Vector3`, span);
          }
          expectCount(4);
          expectSameKind(0);
          expectSameKind(1);
          expectSameKind(2);
          if (args[3] === undefined || !isNumeric(args[3].type)) {
            throw new UnsupportedError(`math value ${method} expects a numeric t`, span);
          }
          return returnsSelf;
        case "octahedron_encode":
          if (kind !== "vector3") {
            throw new UnsupportedError("octahedron_encode is only supported on Vector3", span);
          }
          expectCount(0);
          return { type: "math", container: mathContainer("vector2") };
        case "outer":
          if (kind !== "vector3") {
            throw new UnsupportedError("outer is only supported on Vector3", span);
          }
          expectCount(1);
          expectSameKind(0);
          return { type: "math", container: mathContainer("basis") };
        case "reflect":
        case "slide":
        case "bounce":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError(`${method} is only supported on Vector2 and Vector3`, span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "project":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("project is only supported on Vector2 and Vector3", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "limit_length":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("limit_length is only supported on Vector2 and Vector3", span);
          }
          if (args.length > 1 || (args[0] !== undefined && !isNumeric(args[0].type))) {
            throw new UnsupportedError("math value limit_length expects an optional numeric length", span);
          }
          return returnsSelf;
        case "move_toward":
          if (kind !== "vector2" && kind !== "vector3") {
            throw new UnsupportedError("move_toward is only supported on Vector2 and Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          if (args[1] === undefined || !isNumeric(args[1].type)) {
            throw new UnsupportedError("math value move_toward expects a numeric delta", span);
          }
          return returnsSelf;
        case "posmod":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value posmod is only on float vectors", span);
          }
          expectCount(1);
          if (args[0] === undefined || !isNumeric(args[0].type)) {
            throw new UnsupportedError("math value posmod expects a numeric modulus", span);
          }
          return returnsSelf;
        case "posmodv":
          if (isIntegerMathKind(kind)) {
            throw new UnsupportedError("math value posmodv is only on float vectors", span);
          }
          expectCount(1);
          expectSameKind(0);
          return returnsSelf;
        case "inverse":
          if (kind !== "vector3" && kind !== "vector4") {
            throw new UnsupportedError("inverse is only supported on Vector3 and Vector4", span);
          }
          expectCount(0);
          return returnsSelf;
        case "signed_angle_to":
          if (kind !== "vector3") {
            throw new UnsupportedError("signed_angle_to is only supported on Vector3", span);
          }
          expectCount(2);
          expectSameKind(0);
          expectSameKind(1);
          return { type: "float", container: NO_CONTAINER };
        default:
          throw new UnsupportedError(`math value method '${method}' is outside P13/P22/P24`, span);
      }
    }
  return undefined;
}
