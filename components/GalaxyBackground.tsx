
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import Svg, {
    Circle,
    Defs,
    Ellipse,
    Path,
    RadialGradient,
    Stop,
} from "react-native-svg";

const stars = Array.from({ length: 100 }, (_, i) => ({
  x: (i * 137.508) % 1000,
  y: (i * 97.31) % 1000,
  radius: i % 9 === 0 ? 1.4 : 0.65,
  opacity: 0.12 + (i % 5) * 0.09,
}));

export default function GalaxyBackground() {
  return (
    <View
      pointerEvents="none"
      style={styles.background}
    >
      <LinearGradient
        colors={["#090611", "#160B29", "#090611"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        style={StyleSheet.absoluteFill}
      >
        <Defs>
          <RadialGradient id="purpleGlow">
            <Stop
              offset="0%"
              stopColor="#783FC4"
              stopOpacity={0.45}
            />
            <Stop
              offset="45%"
              stopColor="#57258A"
              stopOpacity={0.25}
            />
            <Stop
              offset="100%"
              stopColor="#32154F"
              stopOpacity={0}
            />
          </RadialGradient>

          <RadialGradient id="violetGlow">
            <Stop
              offset="0%"
              stopColor="#A16BFF"
              stopOpacity={0.24}
            />
            <Stop
              offset="100%"
              stopColor="#57258A"
              stopOpacity={0}
            />
          </RadialGradient>
        </Defs>

<Ellipse
  cx="180"
  cy="730"
  rx="650"
  ry="260"
  transform="rotate(-35 180 730)"
  fill="url(#purpleGlow)"
/>
        

<Ellipse
  cx="820"
  cy="200"
  rx="550"
  ry="240"
  transform="rotate(-30 820 200)"
  fill="url(#violetGlow)"
/>

<Ellipse
  cx="620"
  cy="850"
  rx="500"
  ry="160"
  transform="rotate(-25 620 850)"
  fill="url(#purpleGlow)"
/>

        {Array.from({ length: 12 }, (_, i) => (
          <Path
            key={`wave-${i}`}
            d={`M -200 ${850 + i * 13}
                C 150 ${100 + i * 16},
                650 ${950 + i * 12},
                1200 ${100 + i * 15}`}
            stroke="#B49AFF"
            strokeWidth={1.5}
            strokeOpacity={0.025 + i * 0.002}
            fill="none"
          />
        ))}

        {stars.map((star, i) => (
          <Circle
            key={`star-${i}`}
            cx={star.x}
            cy={star.y}
            r={star.radius}
            fill="#E6D9FF"
            opacity={star.opacity}
          />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  background: {
    ...StyleSheet.absoluteFill,
    overflow: "hidden",
    backgroundColor: "#090611",
  },
});
