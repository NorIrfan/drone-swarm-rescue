import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/* ---------------- ROLE SELECT SCREEN ---------------- */

function RoleSelect({ navigation }) {
    return (
        <View style={styles.containerDark}>
            <Text style={styles.title}>Drone Swarm Rescue</Text>
            <Text style={styles.subtitle}>Coordinated Disaster Response</Text>

            <TouchableOpacity
                style={styles.cardAdmin}
                onPress={() => navigation.navigate("Admin")}
            >
                <MaterialCommunityIcons name="shield" size={40} color="black" />
                <Text style={styles.cardTitle}>Admin</Text>
                <Text>Rescue Command Center</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.cardUser}
                onPress={() => navigation.navigate("RegisterDrone")}
            >
                <MaterialCommunityIcons name="drone" size={40} color="black" />
                <Text style={styles.cardTitle}>Drone Contributor</Text>
                <Text>Volunteer Your Drone</Text>
            </TouchableOpacity>
        </View>
    );
}

/* ---------------- REGISTER DRONE ---------------- */

function RegisterDrone({ navigation }) {
    return (
        <View style={styles.containerLight}>
            <Text style={styles.pageTitle}>Register Drone</Text>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => navigation.navigate("Missions")}
            >
                <Text style={styles.buttonText}>Register Drone</Text>
            </TouchableOpacity>
        </View>
    );
}

/* ---------------- MISSIONS ---------------- */

function Missions({ navigation }) {
    return (
        <View style={styles.containerLight}>
            <Text style={styles.pageTitle}>Active Missions</Text>

            <TouchableOpacity
                style={styles.missionCard}
                onPress={() => navigation.navigate("Assignment")}
            >
                <Text style={styles.missionTitle}>Flood Rescue</Text>
                <Text>Johor</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.missionCard}
                onPress={() => navigation.navigate("Assignment")}
            >
                <Text style={styles.missionTitle}>Earthquake Response</Text>
                <Text>Sabah</Text>
            </TouchableOpacity>
        </View>
    );
}

/* ---------------- MISSION ASSIGNMENT ---------------- */

function Assignment({ navigation }) {
    return (
        <View style={styles.containerLight}>
            <Text style={styles.pageTitle}>Mission Assignment</Text>

            <Text>Sector: C1</Text>
            <Text>Altitude: 40m</Text>
            <Text>Pattern: Grid Scan</Text>

            <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => navigation.navigate("Scan")}
            >
                <Text style={styles.buttonText}>Start Scanning</Text>
            </TouchableOpacity>
        </View>
    );
}

/* ---------------- SCAN RESULT ---------------- */

function ScanResult() {
    return (
        <View style={styles.containerLight}>
            <Text style={styles.pageTitle}>Scan Result</Text>

            <View style={styles.alertBox}>
                <Text style={styles.alertText}>Possible Survivor Detected</Text>
                <Text>Heat signature detected</Text>
            </View>
        </View>
    );
}

/* ---------------- ADMIN DASHBOARD ---------------- */

function Dashboard() {
    return (
        <View style={styles.containerDark}>
            <Text style={styles.pageTitleWhite}>Rescue Command Center</Text>

            <Text style={styles.stat}>Active Drones: 6</Text>
            <Text style={styles.stat}>Coverage: 42%</Text>
            <Text style={styles.stat}>Survivors: 3</Text>
            <Text style={styles.stat}>Avg Battery: 72%</Text>
        </View>
    );
}

/* ---------------- SWARM MAP ---------------- */

function SwarmMap() {
    return (
        <View style={styles.containerDark}>
            <Text style={styles.pageTitleWhite}>Swarm Map</Text>

            <View style={styles.grid}>
                {["A1","A2","A3","B1","B2","B3","C1","C2","C3"].map((s) => (
                    <View key={s} style={styles.gridCell}>
                        <Text style={{color:"white"}}>{s}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

/* ---------------- DRONE LIST ---------------- */

function DroneFleet() {
    return (
        <View style={styles.containerDark}>
            <Text style={styles.pageTitleWhite}>Drone Fleet</Text>
            <Text style={styles.stat}>D01 Eagle-1</Text>
            <Text style={styles.stat}>D02 Hawk-2</Text>
            <Text style={styles.stat}>D04 Falcon-4</Text>
        </View>
    );
}

/* ---------------- CONTROL ---------------- */

function MissionControl() {
    return (
        <View style={styles.containerDark}>
            <Text style={styles.pageTitleWhite}>Mission Control</Text>

            <TouchableOpacity style={styles.controlButton}>
                <Text style={styles.buttonText}>Start Swarm Mission</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.controlButton}>
                <Text style={styles.buttonText}>Recall All Drones</Text>
            </TouchableOpacity>
        </View>
    );
}

/* ---------------- ADMIN TAB NAVIGATION ---------------- */

function AdminTabs() {
    return (
        <Tab.Navigator screenOptions={{ headerShown:false }}>
            <Tab.Screen name="Dashboard" component={Dashboard} />
            <Tab.Screen name="Map" component={SwarmMap} />
            <Tab.Screen name="Drones" component={DroneFleet} />
            <Tab.Screen name="Control" component={MissionControl} />
        </Tab.Navigator>
    );
}

/* ---------------- MAIN APP ---------------- */

export default function App() {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown:false }}>
                <Stack.Screen name="RoleSelect" component={RoleSelect} />
                <Stack.Screen name="RegisterDrone" component={RegisterDrone} />
                <Stack.Screen name="Missions" component={Missions} />
                <Stack.Screen name="Assignment" component={Assignment} />
                <Stack.Screen name="Scan" component={ScanResult} />
                <Stack.Screen name="Admin" component={AdminTabs} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
    containerDark:{
        flex:1,
        backgroundColor:"#0b0b0b",
        alignItems:"center",
        justifyContent:"center"
    },
    containerLight:{
        flex:1,
        backgroundColor:"#f2f2f2",
        alignItems:"center",
        justifyContent:"center"
    },
    title:{
        fontSize:30,
        fontWeight:"bold",
        color:"white"
    },
    subtitle:{
        color:"#aaa",
        marginBottom:40
    },
    cardAdmin:{
        backgroundColor:"#ff6b6b",
        padding:20,
        width:"80%",
        marginBottom:20,
        borderRadius:12,
        alignItems:"center"
    },
    cardUser:{
        backgroundColor:"#6fd1cb",
        padding:20,
        width:"80%",
        borderRadius:12,
        alignItems:"center"
    },
    cardTitle:{
        fontSize:18,
        fontWeight:"bold"
    },
    pageTitle:{
        fontSize:24,
        fontWeight:"bold",
        marginBottom:30
    },
    pageTitleWhite:{
        fontSize:24,
        fontWeight:"bold",
        color:"white",
        marginBottom:20
    },
    primaryButton:{
        backgroundColor:"#6fd1cb",
        padding:15,
        borderRadius:10
    },
    buttonText:{
        color:"white",
        fontWeight:"bold"
    },
    missionCard:{
        backgroundColor:"white",
        padding:20,
        borderRadius:12,
        width:"80%",
        marginBottom:15
    },
    missionTitle:{
        fontSize:18,
        fontWeight:"bold"
    },
    alertBox:{
        backgroundColor:"#ff6b6b",
        padding:20,
        borderRadius:12
    },
    alertText:{
        fontWeight:"bold",
        color:"white"
    },
    stat:{
        color:"white",
        marginTop:10
    },
    grid:{
        flexDirection:"row",
        flexWrap:"wrap",
        width:300
    },
    gridCell:{
        width:100,
        height:100,
        borderWidth:1,
        borderColor:"#333",
        alignItems:"center",
        justifyContent:"center"
    },
    controlButton:{
        backgroundColor:"#ff6b6b",
        padding:15,
        borderRadius:10,
        marginTop:10
    }
});