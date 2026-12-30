import { addTypeHelpers, collectExpressionHelpers } from "./collect/helpers.ts";
import { importClause } from "./collect/index.ts";
import { collectStatementHelpers } from "./collect/statements.ts";
import { emitExpression } from "./expressions.ts";
import { emitClass, emitEnum, emitFunction, emitStatements } from "./statements.ts";
import { customMathVariantInfo, dictObjectPrintHelperName, emitType, mathClass, packedClass, setCallStackTracking, setCurrentFunctionContext } from "./type-mapping.ts";
import type { ImportSets } from "./collect/types.ts";
import type { IrProgram } from "@gd2js/ir";
const ENGINE_METADATA_AUTHORS_JSON = "{\"lead_developers\":[\"Juan Linietsky (reduz)\"],\"project_managers\":[\"Rémi Verschelde (akien-mga)\"],\"founders\":[\"Juan Linietsky (reduz)\",\"Ariel Manzur (punto-)\"],\"developers\":[\"Aaron Franke (aaronfranke)\",\"Aaron Pagano (aaronp64)\",\"Aaron Record (LightningAA)\",\"Adam Johnston (a-johnston)\",\"Adam Scott (adamscott)\",\"Æio Much (AeioMuch)\",\"Alex Drozd (brno32)\",\"Alexander Hartmann (Alex2782)\",\"Alexander Holland (AlexHolly)\",\"Alexey Khoroshavin (allkhor)\",\"Alfred Reinold Baudisch (alfredbaudisch)\",\"Alistair Leslie-Hughes (alesliehughes)\",\"Alket Rexhepi (alketii)\",\"Allen Pestaluky (allenwp)\",\"Alvin Wong (alvinhochun)\",\"Andrea Catania (AndreaCatania)\",\"Andreia Gaita (shana)\",\"Andrés Botero (0xafbf)\",\"Andrii Doroshenko (Xrayez)\",\"Andy Maloney (asmaloney)\",\"Andy Moss (MillionOstrich)\",\"Angad Kambli (angad-k)\",\"Anilforextra (AnilBK)\",\"Anish Bhobe (KidRigger)\",\"Anish Kumar (syntaxerror247)\",\"Anni Ryynänen (anniryynanen)\",\"Anton Yabchinskiy (a12n)\",\"Anutrix\",\"Aren Villanueva (kurikaesu)\",\"Ariel Manzur (punto-)\",\"arkology\",\"Arman Elgudzhyan (puchik)\",\"Arseny Kapoulkine (zeux)\",\"AThousandShips\",\"aXu-AP\",\"Bartłomiej T. Listwon (Listwon)\",\"Bastiaan Olij (BastiaanOlij)\",\"Ben Brookshire (sheepandshepherd)\",\"Benjamin Larsson (Nallebeorn)\",\"Bernat Arlandis (berarma)\",\"Bernhard Liebl (poke1024)\",\"Bhuvan Vemula (Bhu1-V)\",\"bitsawer\",\"Błażej Szczygieł (zaps166)\",\"BlueCube3310\",\"Bojidar Marinov (bojidar-bg)\",\"Brian Semrau (briansemrau)\",\"BrotherShort\",\"Bruno Lourenço (MadEqua)\",\"Cameron Reikes (creikey)\"," +
  "\"Camille Mohr-Daurat (pouleyKetchoupp)\",\"Caner Demirer (cdemirer)\",\"Carl Olsson (not-surt)\",\"Carter Anderson (cart)\",\"ChibiDenDen\",\"ChocolaMint (chocola-mint)\",\"Chris Bradfield (cbscribe)\",\"Chris Cranford (Naros)\",\"Christian Kaiser (ckaiser)\",\"Clay John (clayjohn)\",\"ConteZero\",\"CookieBadger\",\"Dana Olson (adolson)\",\"Daniel J. Ramirez (djrm)\",\"Daniel Rakos (aqnuep)\",\"Daniel Zilberleyb (dzil123)\",\"Danil Alexeev (dalexeev)\",\"dankan1890\",\"Darío Banini (DarioSamo)\",\"David Cambré (Gallilus)\",\"David Sichma (DavidSichma)\",\"David Snopek (dsnopek)\",\"demolke\",\"derammo\",\"Dery Almas (deralmas)\",\"Dharkael (lupoDharkael)\",\"Dirk Steinmetz (rsjtdrjgfuzkfg)\",\"Dmitry Koteroff (Krakean)\",\"Dmitry Maganov (vonagam)\",\"Dominik Jasiński (dreamsComeTrue)\",\"Douglas Leão (DeeJayLSP)\",\"DualMatrix\",\"Ellen Poe (ellenhp)\",\"Emilio Coppola (coppolaemilio)\",\"Emmanuel Barroga (codecustard)\",\"Emmanuel Leblond (touilleMan)\",\"Eoin O'Neill (Eoin-ONeill-Yokai)\",\"Eric Lasota (elasota)\",\"Eric M (EricEzaM)\",\"Eric Rybicki (ericrybick)\",\"Erik Selecký (rxlecky)\",\"est31\",\"Eveline Jarosz (Marqin)\",\"Fabian Mathews (supagu)\",\"Fabio Alessandrelli (Faless)\",\"Fabrice Cipolla (fabriceci)\",\"Ferenc Arn (tagcup)\",\"FireForge (fire-forge)\",\"Florent Guiocheau (Flarkk)\",\"Florian Kothmeier (Dragoncraft89)\",\"follower\",\"foxydevloper\",\"François Belair (Razoric480)\",\"Franklin Sobrinho (TheHX)\",\"Fredia Huya-Kouadio (m4gr3d)\",\"Geequlim\",\"George Marques (vnen)\",\"Gergely Kis (kisg)\",\"Gerrit Großkopf (Grosskopf)\",\"Giganzo\",\"Gilles Roudiere (groud)" +
  "\",\"Gordon MacPherson (RevoluPowered)\",\"Guilherme Felipe de C. G. da Silva (guilhermefelipecgs)\",\"Guillaume Mouton (kiroxas)\",\"Hakim Rouatbi (hakro)\",\"Hanif Bin Ariffin (hbina)\",\"Haoyu Qiu (timothyqiu)\",\"Hein-Pieter van Braam-Stewart (hpvb)\",\"Hendrik Brucker (Geometror)\",\"Hilderin\",\"Hiroshi Ogawa (hi-ogawa)\",\"HolonProduction\",\"homer666\",\"hoontee\",\"Hugo Locurcio (Calinou)\",\"Ian Bishop (ianb96)\",\"Ibrahn Sahir (ibrahn)\",\"Ignacio Roldán Etcheverry (neikeq)\",\"Igor Kordiukiewicz (IgorKordiukiewicz)\",\"Ilaria Cislaghi (QbieShay)\",\"Indah Sylvia (ISylvox)\",\"Ivan Šachov (van800)\",\"J08nY\",\"Jake Young (Duroxxigar)\",\"Jakub Grzesik (kubecz3k)\",\"Jakub Marcowski (Chubercik)\",\"James Buck (jbuck3)\",\"Jamie Pate (jamie-pate)\",\"Jan Haller (Bromeon)\",\"Jason Knight (jasonwinterpixel)\",\"Jayden Sipe (jaydensipe)\",\"Jean-Michel Bernard (jmb462)\",\"Jérôme Gully (Nutriz)\",\"Jia Jun Chai (SkyLucilfer)\",\"jitspoe\",\"Joan Fons Sanchez (JFonS)\",\"Johan Aires Rastén (JohanAR)\",\"Johan Manuel (29jm)\",\"Johannes Witt (HaSa1002)\",\"Jonathan Nicholl (jtnicholl)\",\"Jordan Schidlowsky (winterpixelgames)\",\"Jorrit Rouwe (jrouwe)\",\"Josh Jones (DarkKilauea)\",\"Joshua Grams (JoshuaGrams)\",\"Juan Linietsky (reduz)\",\"Julian Murgia (StraToN)\",\"Julien Nguyen (Blackiris)\",\"Jummit\",\"Justo Delgado (mrcdk)\",\"K. S. Ernest (iFire) Lee (fire)\",\"Kaleb Reid (Kaleb-Reid)\",\"karroffel\",\"Kasper Arnklit Frandsen (Arnklit)\",\"Kassandra Pucher (PucklaJ)\",\"Kelly Thomas (KellyThomas)\",\"Kit Bishop (kitbdev)\",\"kleonc\",\"KOGA Mitsuhiro (shiena)\",\"Koliur Rahma" +
  "n (dugramen)\",\"Kongfa Waroros (gongpha)\",\"Kostadin Damyanov (Max-Might)\",\"Koyper\",\"Kyle Eichlin (likeich)\",\"Lander (lander-vr)\",\"Lars Pettersson (larspet)\",\"lawnjelly\",\"Leon Krause (leonkrause)\",\"Liz Haas (27thLiz)\",\"Logan Detrick (lodetrick)\",\"Logan Lang (devloglogan)\",\"Lucien Menassol (Kanabenki)\",\"Lukas Tenbrink (Ivorforce)\",\"Luo Zhihao (beicause)\",\"Lyuma\",\"Maganty Rushyendra (mrushyendra)\",\"Magian (magian1127)\",\"Mai Lavelle (maiself)\",\"Malcolm Anderson (Meorge)\",\"Malcolm Nixon (Malcolmnixon)\",\"Manuele Finocchiaro (m4nu3lf)\",\"Marc Gilleron (Zylann)\",\"Marcel Admiraal (madmiraal)\",\"Marcelo Fernandez (marcelofg55)\",\"Marcin Zawiejski (dragmz)\",\"Marcus Brummer (mbrlabs)\",\"Marcus Elg (MCrafterzz)\",\"Mariano Javier Suligoy (MarianoGnu)\",\"Mario Liebisch (MarioLiebisch)\",\"Mario Schlack (hurikhan)\",\"Marios Staikopoulos (marstaik)\",\"Marius Hanl (Maran23)\",\"Mark DiBarry (markdibarry)\",\"Mark Riedesel (klowner)\",\"Markus Sauermann (Sauermann)\",\"Martin Capitanio (capnm)\",\"Martin Liška (marxin)\",\"Martin Sjursen (binbitten)\",\"marynate\",\"Masoud BH (masoudbh3)\",\"Mateo Kuruk Miccino (kuruk-mm)\",\"Matias N. Goldberg (darksylinc)\",\"MatheusMDX (matheusmdx)\",\"Matthew (skyace65)\",\"Matthew Murphy (mashumafi)\",\"Matthias Hölzl (hoelzl)\",\"Max Hilbrunner (mhilbrunner)\",\"Meru Patel (Janglee123)\",\"merumelu\",\"MewPurPur\",\"Michael Alexsander (YeldhamDev)\",\"Michael Precup (precup)\",\"Michael Russkikh (Summersay415)\",\"Michał Iwańczuk (iwek7)\",\"MichiRecRoom (LikeLakers2)\",\"Micky (Mickeon)\",\"Mika Viskari (miv391)\"," +
  "\"Mikael Hermansson (mihe)\",\"MinusKube\",\"MJacred\",\"Mounir Tohami (WhalesState)\",\"mrezai\",\"Muhammad Huri (CakHuri)\",\"muiroc\",\"Muller-Castro\",\"myaaaaaaaaa\",\"Nathalie Galla (MurderVeggie)\",\"Nathan Franke (nathanfranke)\",\"Nathan Lovato (NathanLovato)\",\"Nathan Warden (NathanWarden)\",\"Nazarii Yablonskyi (Nazarwadim)\",\"Nicholas Huelin (SirQuartz)\",\"Nikita Lita (nikitalita)\",\"Nils André-Chang (NilsIrl)\",\"Nintorch\",\"Noah Beard (TwistedTwigleg)\",\"Nông Văn Tình (nongvantinh)\",\"Nuno Donato (nunodonato)\",\"ocean (they/them) (anvilfolk)\",\"Omar El Sheikh (The-O-King)\",\"Ovnuniarchos\",\"Pablo Andres Fuente (pafuent)\",\"Pascal Richter (ShyRed)\",\"passivestar\",\"Patrick (firefly2442)\",\"Patrick Dawson (pkdawson)\",\"Patrick Exner (FlameLizard)\",\"patwork\",\"Paul Batty (Paulb23)\",\"Paul Joannon (paulloz)\",\"Paul Trojahn (ptrojahn)\",\"Pāvels Nadtočajevs (bruvzg)\",\"Paweł Fertyk (pfertyk)\",\"Pawel Kowal (pkowal1982)\",\"Pawel Lampe (Scony)\",\"Pedro J. Estébanez (RandomShaper)\",\"Pieter-Jan Briers (PJB3005)\",\"Poommetee Ketson (Noshyaar)\",\"Przemysław Gołąb (n-pigeon)\",\"Radiant (radiantgurl)\",\"Rafael M. G. (rafallus)\",\"Rafał Mikrut (qarmin)\",\"Raffaele Picca (RPicster)\",\"Ralf Hölzemer (rollenrolm)\",\"Ramesh Ravone (RameshRavone)\",\"Raphael2048\",\"Raul Santos (raulsntos)\",\"Ray Koopa (RayKoopa)\",\"RedMser\",\"RedworkDE\",\"Rémi Verschelde (akien-mga)\",\"Rhody Lugo (rraallvv)\",\"Ricardo Buring (rburing)\",\"Ricardo Subtil (Ev1lbl0w)\",\"Robert Yevdokimov (ryevdokimov)\",\"Roberto F. Arroyo (robfram)\",\"Robin Hübner (profan)\",\"romulox-x\",\"Ru" +
  "dolph Bester (Rudolph-B)\",\"Rune Smith (rune-scape)\",\"Ruslan Mustakov (endragor)\",\"Ryan Roden-Corrent (rrcore)\",\"Saniko (sanikoyes)\",\"santouits\",\"Saracen (SaracenOne)\",\"Septian Ganendra S. K. (sepTN)\",\"Sergey Minakov (naithar)\",\"sersoong\",\"Shiqing (kawa-yoiko)\",\"Silc 'Tokage' Renew (TokageItLab)\",\"Simon Schoenenberger (detomon)\",\"Simon Wenner (swenner)\",\"Skyth (Asilkan) (blueskythlikesclouds)\",\"smix8\",\"snailrhymer\",\"Sofox (TheSofox)\",\"Stanislav Labzyuk (DarkMessiah)\",\"Stijn Hinlopen (hinlopen)\",\"stmSi\",\"Stuart Carnie (stuartcarnie)\",\"Swarnim Arun (minraws)\",\"TC (floppyhammer)\",\"TechnoPorg\",\"tetrapod00\",\"Thaddeus Crews (Repiteo)\",\"Thakee Nathees (ThakeeNathees)\",\"thebestnom\",\"Theo Hallenius (TheoXD)\",\"Thomas ten Cate (ttencate)\",\"Timo (toger5)\",\"Timo Schwarzer (timoschwarzer)\",\"Timothé Bonhoure (ajreckof)\",\"Tomasz Chabora (KoBeWi)\",\"Travis Lange (TCROC)\",\"trollodel\",\"Twarit Waikar (IronicallySerious)\",\"Umang Kalra (theoway)\",\"V. Vamsi Krishna (vkbsb)\",\"vaner (vaner-org)\",\"Victor Hampel (havi05)\",\"Vinzenz Feenstra (vinzenz)\",\"Vitika Soni (Vitika9)\",\"Wilhem Barbier (nounoursheureux)\",\"Will Nations (willnationsdev)\",\"William Deurwaarder (williamd67)\",\"Wilson E. Alvarez (Rubonnek)\",\"Xavier Cho (mysticfall)\",\"Xu Huisheng (xuhuisheng)\",\"Yaohua Xiong (xiongyaohua)\",\"ydeltastar\",\"Yevhen Babiichuk (dustdfg)\",\"yg2f (SuperUserNameMan)\",\"Yordan Dolchinkov (Jordyfel)\",\"Yufeng Ying (YYF233333)\",\"Yuri Rubinsky (Chaosus)\",\"Yuri Sizov (YuriSizov)\",\"Zae Chao (zaevi)\",\"Zak Stam (zaksnet)\",\"Zher H" +
  "uei Lee (leezh)\",\"Zi Ye (MajorMcDoom)\",\"ZuBsPaCe\",\"Дмитрий Сальников (DmitriySalnikov)\",\"박한얼 (volzhs)\",\"忘忧の (Daylily-Zeleen)\",\"神麤詭末 (scgm0)\",\"谢天 (jsjtxietian)\",\"风青山 (Rindbee)\"]}";
const ENGINE_METADATA_COPYRIGHT_JSON = "[{\"name\":\"Godot Engine\",\"parts\":[{\"files\":[\"*\"],\"copyright\":[\"2014-present, Godot Engine contributors\",\"2007-2014, Juan Linietsky, Ariel Manzur\"],\"license\":\"Expat\"}]},{\"name\":\"Godot Engine logo\",\"parts\":[{\"files\":[\"icon.png\",\"icon.svg\",\"logo.png\",\"logo.svg\"],\"copyright\":[\"2017, Andrea Calabró\"],\"license\":\"CC-BY-4.0\"}]},{\"name\":\"Bullet Continuous Collision Detection and Physics Library\",\"parts\":[{\"files\":[\"core/math/convex_hull.cpp\",\"core/math/convex_hull.h\"],\"copyright\":[\"2011, Ole Kniemeyer, MAXON, www.maxon.net\",\"2014-present, Godot Engine contributors\",\"2007-2014, Juan Linietsky, Ariel Manzur\"],\"license\":\"Expat and Zlib\"},{\"files\":[\"modules/godot_physics_3d/gjk_epa.cpp\",\"modules/godot_physics_3d/joints/godot_generic_6dof_joint_3d.cpp\",\"modules/godot_physics_3d/joints/godot_generic_6dof_joint_3d.h\",\"modules/godot_physics_3d/joints/godot_hinge_joint_3d.cpp\",\"modules/godot_physics_3d/joints/godot_hinge_joint_3d.h\",\"modules/godot_physics_3d/joints/godot_jacobian_entry_3d.h\",\"modules/godot_physics_3d/joints/godot_pin_joint_3d.cpp\",\"modules/godot_physics_3d/joints/godot_pin_joint_3d.h\",\"modules/godot_physics_3d/joints/godot_slider_joint_3d.cpp\",\"modules/godot_physics_3d/joints/godot_slider_joint_3d.h\",\"modules/godot_physics_3d/godot_soft_body_3d.cpp\",\"modules/godot_physics_3d/godot_soft_body_3d.h\",\"modules/godot_physics_3d/godot_shape_3d.cpp\",\"modules/godot_physics_3d/godot_shape_3d.h\"],\"copyright\":[\"2003-2008, Erwin Coumans\",\"2014-present, Godot Engine contributors\",\"2007-2014," +
  " Juan Linietsky, Ariel Manzur\"],\"license\":\"Expat and Zlib\"},{\"files\":[\"modules/godot_physics_3d/joints/godot_cone_twist_joint_3d.cpp\",\"modules/godot_physics_3d/joints/godot_cone_twist_joint_3d.h\"],\"copyright\":[\"2007, Starbreeze Studios\",\"2014-present, Godot Engine contributors\",\"2007-2014, Juan Linietsky, Ariel Manzur\"],\"license\":\"Expat and Zlib\"}]},{\"name\":\"Linux AppStream Metadata File\",\"parts\":[{\"files\":[\"misc/dist/linux/org.godotengine.Godot.appdata.xml\"],\"copyright\":[\"2017-2022, Rémi Verschelde\"],\"license\":\"CC0-1.0\"}]},{\"name\":\"Betsy\",\"parts\":[{\"files\":[\"modules/betsy/alpha_stitch.glsl\",\"modules/betsy/bc1.glsl\",\"modules/betsy/bc4.glsl\",\"modules/betsy/bc6h.glsl\"],\"copyright\":[\"2020-2022, Matias N. Goldberg\"],\"license\":\"Expat\"}]},{\"name\":\"Chipmunk2D Joint Constraints\",\"parts\":[{\"files\":[\"modules/godot_physics_2d/godot_joints_2d.cpp\"],\"copyright\":[\"2007, Scott Lembcke\"],\"license\":\"Expat\"}]},{\"name\":\"Open Dynamics Engine\",\"parts\":[{\"files\":[\"modules/godot_physics_3d/godot_collision_solver_3d_sat.cpp\"],\"copyright\":[\"2001-2003, Russell L. Smith, Alen Ladavac, Nguyen Binh\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"Jolt Physics\",\"parts\":[{\"files\":[\"modules/jolt_physics/spaces/jolt_temp_allocator.cpp\"],\"copyright\":[\"2021, Jorrit Rouwe\",\"2014-present, Godot Engine contributors\",\"2007-2014, Juan Linietsky, Ariel Manzur\"],\"license\":\"Expat\"},{\"files\":[\"thirdparty/jolt_physics/*\"],\"copyright\":[\"2021, Jorrit Rouwe\"],\"license\":\"Expat\"}]},{\"name\":\"Joint Non-Local Means (JNLM) denoiser\",\"part" +
  "s\":[{\"files\":[\"modules/lightmapper_rd/lm_compute.glsl\"],\"copyright\":[\"2020, Manuel Prandini\",\"2014-present, Godot Engine contributors\",\"2007-2014, Juan Linietsky, Ariel Manzur\"],\"license\":\"Expat\"}]},{\"name\":\"The Android Open Source Project\",\"parts\":[{\"files\":[\"platform/android/java/editor/src/main/java/com/android/*\",\"platform/android/java/lib/src/main/aidl/com/android/*\",\"platform/android/java/lib/src/main/res/layout/status_bar_ongoing_event_progress_bar.xml\",\"platform/android/java/lib/src/main/java/com/google/android/*\"],\"copyright\":[\"2008-2016, The Android Open Source Project\",\"2002, Google, Inc.\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"ProcessPhoenix\",\"parts\":[{\"files\":[\"platform/android/java/lib/src/main/java/org/godotengine/godot/utils/ProcessPhoenix.java\"],\"copyright\":[\"2015, Jake Wharton\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"Robert Penner's Easing Functions\",\"parts\":[{\"files\":[\"scene/animation/easing_equations.h\"],\"copyright\":[\"2001, Robert Penner\",\"2014-present, Godot Engine contributors\",\"2007-2014, Juan Linietsky, Ariel Manzur\"],\"license\":\"Expat\"}]},{\"name\":\"NVidia's FXAA 3.11, simplified by Simon Rodriguez\",\"parts\":[{\"files\":[\"servers/rendering/renderer_rd/shaders/effects/tonemap.glsl\"],\"copyright\":[\"2014-2015, NVIDIA CORPORATION\",\"2017 Simon Rodriguez\"],\"license\":\"BSD-3-clause and Expat\"}]},{\"name\":\"Intel ASSAO and related files\",\"parts\":[{\"files\":[\"servers/rendering/renderer_rd/shaders/effects/ss_effects_downsample.glsl\",\"servers/rendering/renderer_rd/shaders/effects" +
  "/ssao_blur.glsl\",\"servers/rendering/renderer_rd/shaders/effects/ssao_importance_map.glsl\",\"servers/rendering/renderer_rd/shaders/effects/ssao_interleave.glsl\",\"servers/rendering/renderer_rd/shaders/effects/ssao.glsl\",\"servers/rendering/renderer_rd/shaders/effects/ssil_blur.glsl\",\"servers/rendering/renderer_rd/shaders/effects/ssil_importance_map.glsl\",\"servers/rendering/renderer_rd/shaders/effects/ssil_interleave.glsl\",\"servers/rendering/renderer_rd/shaders/effects/ssil.glsl\"],\"copyright\":[\"2016, Intel Corporation\"],\"license\":\"Expat\"}]},{\"name\":\"Temporal Anti-Aliasing resolve implementation\",\"parts\":[{\"files\":[\"servers/rendering/renderer_rd/shaders/effects/taa_resolve.glsl\"],\"copyright\":[\"2016, Panos Karabelas\"],\"license\":\"Expat\"}]},{\"name\":\"Subpixel Morphological Antialiasing\",\"parts\":[{\"files\":[\"servers/rendering/renderer_rd/shaders/effects/smaa_blending.glsl\",\"servers/rendering/renderer_rd/shaders/effects/smaa_weight_calculation.glsl\",\"servers/rendering/renderer_rd/shaders/effects/smaa_edge_detection.glsl\",\"thirdparty/smaa/*\"],\"copyright\":[\"2013, Jorge Jimenez\",\"2013, Jose I. Echevarria\",\"2013, Belen Masia\",\"2013, Fernando Navarro\",\"2013, Diego Gutierrez\"],\"license\":\"Expat\"}]},{\"name\":\"AccessKit\",\"parts\":[{\"files\":[\"thirdparty/accesskit/*\"],\"copyright\":[\"2023, The AccessKit Authors.\"],\"license\":\"Expat\"}]},{\"name\":\"AMD FidelityFX Super Resolution\",\"parts\":[{\"files\":[\"thirdparty/amd-fsr/*\"],\"copyright\":[\"2021, Advanced Micro Devices, Inc.\"],\"license\":\"Expat\"}]},{\"name\":\"AMD F" +
  "idelityFX Super Resolution 2\",\"parts\":[{\"files\":[\"thirdparty/amd-fsr2/*\"],\"copyright\":[\"2022-2023, Advanced Micro Devices, Inc.\"],\"license\":\"Expat\"}]},{\"name\":\"ANGLE\",\"parts\":[{\"files\":[\"thirdparty/angle/*\"],\"copyright\":[\"2018, The ANGLE Project Authors.\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"Arm ASTC Encoder\",\"parts\":[{\"files\":[\"thirdparty/astcenc/*\"],\"copyright\":[\"2011-2025, Arm Limited\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"Basis Universal\",\"parts\":[{\"files\":[\"thirdparty/basis_universal/*\"],\"copyright\":[\"2019-2025, Binomial LLC.\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"Brotli\",\"parts\":[{\"files\":[\"thirdparty/brotli/*\"],\"copyright\":[\"2009, 2010, 2013-2016 by the Brotli Authors.\"],\"license\":\"Expat\"}]},{\"name\":\"CA certificates\",\"parts\":[{\"files\":[\"thirdparty/certs/ca-bundle.crt\"],\"copyright\":[\"Mozilla Contributors\"],\"license\":\"MPL-2.0\"}]},{\"name\":\"Clipper2\",\"parts\":[{\"files\":[\"thirdparty/clipper2/*\"],\"copyright\":[\"2010-2025, Angus Johnson\"],\"license\":\"BSL-1.0\"}]},{\"name\":\"Convection Texture Tools Stand-Alone Kernels\",\"parts\":[{\"files\":[\"thirdparty/cvtt/*\"],\"copyright\":[\"2018, Eric Lasota\",\"2018, Microsoft Corp.\"],\"license\":\"Expat\"}]},{\"name\":\"D3D12 Memory Allocator\",\"parts\":[{\"files\":[\"thirdparty/d3d12ma/*\"],\"copyright\":[\"2019-2022 Advanced Micro Devices, Inc.\"],\"license\":\"Expat\"}]},{\"name\":\"DirectX Headers\",\"parts\":[{\"files\":[\"thirdparty/directx_headers/*\"],\"copyright\":[\"Microsoft Corporation\"],\"license\":\"Expat\"}]},{\"name\":\"doctest\",\"parts\":[{\"files\":[\"thirdparty/doctest/*\"],\"copyr" +
  "ight\":[\"2016-2023, Viktor Kirilov\"],\"license\":\"Expat\"}]},{\"name\":\"dr_libs\",\"parts\":[{\"files\":[\"thirdparty/dr_libs/*\"],\"copyright\":[\"2020, David Reid\"],\"license\":\"Unlicense or MIT-0\"}]},{\"name\":\"Embree\",\"parts\":[{\"files\":[\"thirdparty/embree/*\"],\"copyright\":[\"2009-2021 Intel Corporation\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"ENet\",\"parts\":[{\"files\":[\"thirdparty/enet/*\"],\"copyright\":[\"2002-2024, Lee Salzman\"],\"license\":\"Expat\"}]},{\"name\":\"etcpak\",\"parts\":[{\"files\":[\"thirdparty/etcpak/*\"],\"copyright\":[\"2013-2022, Bartosz Taudul\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"DroidSans font\",\"parts\":[{\"files\":[\"thirdparty/fonts/DroidSans*.woff2\"],\"copyright\":[\"2008, The Android Open Source Project\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"Inter font\",\"parts\":[{\"files\":[\"thirdparty/fonts/Inter*.woff2\"],\"copyright\":[\"2016, The Inter Project Authors\"],\"license\":\"OFL-1.1\"}]},{\"name\":\"JetBrains Mono font\",\"parts\":[{\"files\":[\"thirdparty/fonts/JetBrainsMono_Regular.woff2\"],\"copyright\":[\"2020, JetBrains s.r.o.\"],\"license\":\"OFL-1.1\"}]},{\"name\":\"Noto Sans font\",\"parts\":[{\"files\":[\"thirdparty/fonts/NotoSans*.woff2\"],\"copyright\":[\"2012, Google Inc.\"],\"license\":\"OFL-1.1\"}]},{\"name\":\"Open Sans font\",\"parts\":[{\"files\":[\"thirdparty/fonts/OpenSans*.woff2\"],\"copyright\":[\"2020, The Open Sans Project Authors\"],\"license\":\"OFL-1.1\"}]},{\"name\":\"Vazirmatn font\",\"parts\":[{\"files\":[\"thirdparty/fonts/Vazirmatn*.woff2\"],\"copyright\":[\"2015, The Vazirmatn Project Authors.\"],\"license\":\"OFL-1.1\"}]},{\"name\":\"The FreeType Project" +
  "\",\"parts\":[{\"files\":[\"thirdparty/freetype/*\"],\"copyright\":[\"1996-2025, David Turner, Robert Wilhelm, and Werner Lemberg.\"],\"license\":\"FTL\"}]},{\"name\":\"glad\",\"parts\":[{\"files\":[\"thirdparty/glad/*\"],\"copyright\":[\"2013-2022, David Herberth\",\"2013-2020, The Khronos Group Inc.\"],\"license\":\"CC0-1.0 and Apache-2.0\"}]},{\"name\":\"glslang\",\"parts\":[{\"files\":[\"thirdparty/glslang/*\"],\"copyright\":[\"2015-2020, Google, Inc.\",\"2014-2020, The Khronos Group Inc\",\"2002, NVIDIA Corporation.\"],\"license\":\"glslang\"}]},{\"name\":\"Graphite engine\",\"parts\":[{\"files\":[\"thirdparty/graphite/*\"],\"copyright\":[\"2010, SIL International\"],\"license\":\"Expat\"}]},{\"name\":\"Grisu2 float serialization algorithm\",\"parts\":[{\"files\":[\"thirdparty/grisu2/*\"],\"copyright\":[\"2009, Florian Loitsch\",\"2018-2023, The simdjson authors\"],\"license\":\"Expat and Apache-2.0\"}]},{\"name\":\"HarfBuzz text shaping library\",\"parts\":[{\"files\":[\"thirdparty/harfbuzz/*\"],\"copyright\":[\"2010-2022, Google, Inc.\",\"2015-2020, Ebrahim Byagowi\",\"2019,2020, Facebook, Inc.\",\"2012, 2015, Mozilla Foundation\",\"2011, Codethink Limited\",\"2008, 2010, Nokia Corporation and/or its subsidiary(-ies)\",\"2009, Keith Stribley\",\"2011, Martin Hosken and SIL International\",\"2007, Chris Wilson\",\"2005-2006, 2020-2023, Behdad Esfahbod\",\"2004, 2007-2010, 2013, 2021-2023, Red Hat, Inc.\",\"1998-2005, David Turner and Werner Lemberg\",\"2016, Igalia, S.L.\",\"2022, Matthias Clasen\",\"2018, 2021, Khaled Hosny\",\"2018-2020, Adobe, Inc.\",\"2013-2015, Alexei Podtelezhnikov\"],\"license\":\"HarfBu" +
  "zz\"}]},{\"name\":\"International Components for Unicode\",\"parts\":[{\"files\":[\"thirdparty/icu4c/*\"],\"copyright\":[\"2016-2024, Unicode, Inc.\"],\"license\":\"Unicode\"}]},{\"name\":\"libbacktrace\",\"parts\":[{\"files\":[\"thirdparty/libbacktrace/*\"],\"copyright\":[\"2012-2021, Free Software Foundation, Inc.\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"libjpeg-turbo\",\"parts\":[{\"files\":[\"thirdparty/libjpeg-turbo/*\"],\"copyright\":[\"2009-2025, D. R. Commander\",\"2015, Viktor Szathmáry.\",\"1991-2020, Thomas G. Lane, Guido Vollbeding\"],\"license\":\"BSD-3-clause and IJG\"}]},{\"name\":\"KTX\",\"parts\":[{\"files\":[\"thirdparty/libktx/*\"],\"copyright\":[\"2013-2020, Mark Callow\",\"2010-2020 The Khronos Group, Inc.\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"OggVorbis\",\"parts\":[{\"files\":[\"thirdparty/libogg/*\"],\"copyright\":[\"2002, Xiph.org Foundation\"],\"license\":\"BSD-3-clause\"},{\"files\":[\"thirdparty/libvorbis/*\"],\"copyright\":[\"2002-2015, Xiph.org Foundation\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"libpng\",\"parts\":[{\"files\":[\"thirdparty/libpng/*\"],\"copyright\":[\"1995-2026, The PNG Reference Library Authors.\",\"2018-2026, Cosmin Truta.\",\"2000-2002, 2004, 2006-2018 Glenn Randers-Pehrson.\",\"1996-1997, Andreas Dilger.\",\"1995-1996, Guy Eric Schalnat, Group 42, Inc.\"],\"license\":\"Zlib\"}]},{\"name\":\"OggTheora\",\"parts\":[{\"files\":[\"thirdparty/libtheora/*\"],\"copyright\":[\"2002-2009, Xiph.org Foundation\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"WebP codec\",\"parts\":[{\"files\":[\"thirdparty/libwebp/*\"],\"copyright\":[\"2010, Google Inc.\"],\"license\":\"BSD-3-clause\"}]}," +
  "{\"name\":\"Manifold\",\"parts\":[{\"files\":[\"thirdparty/manifold/*\"],\"copyright\":[\"2020-2025, The Manifold Authors\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"Mbed TLS\",\"parts\":[{\"files\":[\"thirdparty/mbedtls/*\"],\"copyright\":[\"The Mbed TLS Contributors\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"meshoptimizer\",\"parts\":[{\"files\":[\"thirdparty/meshoptimizer/*\"],\"copyright\":[\"2016-2024, Arseny Kapoulkine\"],\"license\":\"Expat\"}]},{\"name\":\"mingw-std-threads\",\"parts\":[{\"files\":[\"thirdparty/mingw-std-threads/*\"],\"copyright\":[\"2016, Mega Limited\"],\"license\":\"BSD-2-clause\"}]},{\"name\":\"MiniUPnP Project\",\"parts\":[{\"files\":[\"thirdparty/miniupnpc/*\"],\"copyright\":[\"2005-2025, Thomas Bernard\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"MiniZip\",\"parts\":[{\"files\":[\"thirdparty/minizip/*\"],\"copyright\":[\"1998-2026, Gilles Vollant\",\"2007-2008, Even Rouault\",\"2009-2010, Mathias Svensson\"],\"license\":\"Zlib\"}]},{\"name\":\"bcdec\",\"parts\":[{\"files\":[\"thirdparty/misc/bcdec.h\"],\"copyright\":[\"2022, Sergii Kudlai\"],\"license\":\"Expat\"}]},{\"name\":\"Fast Filtering of Reflection Probes\",\"parts\":[{\"files\":[\"thirdparty/misc/cubemap_coeffs.h\"],\"copyright\":[\"2016, Activision Publishing, Inc.\"],\"license\":\"Expat\"}]},{\"name\":\"FastLZ\",\"parts\":[{\"files\":[\"thirdparty/misc/fastlz.c\",\"thirdparty/misc/fastlz.h\"],\"copyright\":[\"2005-2020, Ariya Hidayat\"],\"license\":\"Expat\"}]},{\"name\":\"FastNoise Lite\",\"parts\":[{\"files\":[\"thirdparty/misc/FastNoiseLite.h\"],\"copyright\":[\"2023, Jordan Peck and contributors\"],\"license\":\"Expat\"}]},{\"name\":\"libjingle\",\"parts\":[{\"fil" +
  "es\":[\"thirdparty/misc/ifaddrs-android.cc\",\"thirdparty/misc/ifaddrs-android.h\"],\"copyright\":[\"2012-2013, Google Inc.\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"Tangent Space Normal Maps implementation\",\"parts\":[{\"files\":[\"thirdparty/misc/mikktspace.c\",\"thirdparty/misc/mikktspace.h\"],\"copyright\":[\"2011, Morten S. Mikkelsen\"],\"license\":\"Zlib\"}]},{\"name\":\"NVIDIA NVAPI (minimal excerpt)\",\"parts\":[{\"files\":[\"thirdparty/misc/nvapi_minimal.h\"],\"copyright\":[\"2019-2022, NVIDIA Corporation\"],\"license\":\"Expat\"}]},{\"name\":\"OK Lab color space\",\"parts\":[{\"files\":[\"thirdparty/misc/ok_color.h\",\"thirdparty/misc/ok_color_shader.h\"],\"copyright\":[\"2021, Björn Ottosson\"],\"license\":\"Expat\"}]},{\"name\":\"Minimal PCG32 implementation\",\"parts\":[{\"files\":[\"thirdparty/misc/pcg.cpp\",\"thirdparty/misc/pcg.h\"],\"copyright\":[\"2014, M.E. O'Neill\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"PolyPartition / Triangulator\",\"parts\":[{\"files\":[\"thirdparty/misc/polypartition.cpp\",\"thirdparty/misc/polypartition.h\"],\"copyright\":[\"2011-2021, Ivan Fratric and contributors\"],\"license\":\"Expat\"}]},{\"name\":\"Quite OK Audio Format\",\"parts\":[{\"files\":[\"thirdparty/misc/qoa.h\"],\"copyright\":[\"2023, Dominic Szablewski\"],\"license\":\"Expat\"}]},{\"name\":\"r128 library\",\"parts\":[{\"files\":[\"thirdparty/misc/r128.c\",\"thirdparty/misc/r128.h\"],\"copyright\":[\"Alan Hickman\"],\"license\":\"Unlicense\"}]},{\"name\":\"SMAZ\",\"parts\":[{\"files\":[\"thirdparty/misc/smaz.c\",\"thirdparty/misc/smaz.h\"],\"copyright\":[\"2006-2009, Salvatore Sanfilippo\"],\"license\":\"BSD-3-clause\"}]},{\"" +
  "name\":\"SMOL-V\",\"parts\":[{\"files\":[\"thirdparty/misc/smolv.cpp\",\"thirdparty/misc/smolv.h\"],\"copyright\":[\"2016-2024, Aras Pranckevicius\"],\"license\":\"Unlicense or Expat\"}]},{\"name\":\"stb libraries\",\"parts\":[{\"files\":[\"thirdparty/misc/stb_rect_pack.h\"],\"copyright\":[\"Sean Barrett\"],\"license\":\"Unlicense or Expat\"}]},{\"name\":\"YUV2RGB\",\"parts\":[{\"files\":[\"thirdparty/misc/yuv2rgb.h\"],\"copyright\":[\"2008-2011, Robin Watts\"],\"license\":\"BSD-2-clause\"}]},{\"name\":\"Multi-channel signed distance field generator\",\"parts\":[{\"files\":[\"thirdparty/msdfgen/*\"],\"copyright\":[\"2014-2025, Viktor Chlumsky\"],\"license\":\"Expat\"}]},{\"name\":\"OpenXR Loader\",\"parts\":[{\"files\":[\"thirdparty/openxr/*\"],\"copyright\":[\"2020-2025, The Khronos Group Inc.\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"PCRE2\",\"parts\":[{\"files\":[\"thirdparty/pcre2/*\"],\"copyright\":[\"1997-2024, University of Cambridge\",\"2009-2024, Zoltan Herczeg\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"Recast\",\"parts\":[{\"files\":[\"thirdparty/recastnavigation/*\"],\"copyright\":[\"2009, Mikko Mononen\"],\"license\":\"Zlib\"}]},{\"name\":\"RVO2\",\"parts\":[{\"files\":[\"thirdparty/rvo2/*\"],\"copyright\":[\"2016, University of North Carolina at Chapel Hill\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"SDL\",\"parts\":[{\"files\":[\"thirdparty/sdl/*\"],\"copyright\":[\"1997-2025, Sam Lantinga\"],\"license\":\"Zlib\"}]},{\"name\":\"hidapi\",\"parts\":[{\"files\":[\"thirdparty/sdl/hidapi/*\"],\"copyright\":[\"2010, Alan Ott, Signal 11 Software\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"SPIRV-Cross\",\"parts\":[{\"files\":[\"thirdparty/spirv-cr" +
  "oss/*\"],\"copyright\":[\"2015-2021, Arm Limited\"],\"license\":\"Apache-2.0 or Expat\"}]},{\"name\":\"SPIRV-Reflect\",\"parts\":[{\"files\":[\"thirdparty/spirv-reflect/*\"],\"copyright\":[\"2017-2022, Google Inc.\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"Swappy\",\"parts\":[{\"files\":[\"thirdparty/swappy-frame-pacing/*\"],\"copyright\":[\"2019, The Android Open Source Project\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"ThorVG\",\"parts\":[{\"files\":[\"thirdparty/thorvg/*\"],\"copyright\":[\"2020-2024, The ThorVG Project\"],\"license\":\"Expat\"}]},{\"name\":\"TinyEXR\",\"parts\":[{\"files\":[\"thirdparty/tinyexr/*\"],\"copyright\":[\"2014-2021, Syoyo Fujita\",\"2002, Industrial Light & Magic, a division of Lucas Digital Ltd. LLC\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"ufbx\",\"parts\":[{\"files\":[\"thirdparty/ufbx/*\"],\"copyright\":[\"2020, Samuli Raivio\"],\"license\":\"Expat\"}]},{\"name\":\"V-HACD\",\"parts\":[{\"files\":[\"thirdparty/vhacd/*\"],\"copyright\":[\"2011, Khaled Mamou\",\"2003-2009, Erwin Coumans\"],\"license\":\"BSD-3-clause\"}]},{\"name\":\"volk\",\"parts\":[{\"files\":[\"thirdparty/volk/*\"],\"copyright\":[\"2018-2024, Arseny Kapoulkine\"],\"license\":\"Expat\"}]},{\"name\":\"Vulkan Headers\",\"parts\":[{\"files\":[\"thirdparty/vulkan/*\"],\"copyright\":[\"2014-2024, The Khronos Group Inc.\",\"2014-2024, Valve Corporation\",\"2014-2024, LunarG, Inc.\"],\"license\":\"Apache-2.0\"}]},{\"name\":\"Vulkan Memory Allocator\",\"parts\":[{\"files\":[\"thirdparty/vulkan/vk_mem_alloc.h\"],\"copyright\":[\"2017-2024, Advanced Micro Devices, Inc.\"],\"license\":\"Expat\"}]},{\"name\":\"Wayland core protocol\",\"parts\":[{\"files\":[\"thi" +
  "rdparty/wayland/*\"],\"copyright\":[\"2008-2012, Kristian Høgsberg\",\"2010-2012, Intel Corporation\",\"2011, Benjamin Franzke\",\"2012, Collabora, Ltd.\"],\"license\":\"Expat\"}]},{\"name\":\"Wayland protocols\",\"parts\":[{\"files\":[\"thirdparty/wayland-protocols/*\"],\"copyright\":[\"2008-2013, Kristian Høgsberg\",\"2010-2013, Intel Corporation\",\"2013, Rafael Antognolli\",\"2013, Jasper St. Pierre\",\"2014, Jonas Ådahl\",\"2014, Jason Ekstrand\",\"2014-2015, Collabora, Ltd.\",\"2015, Red Hat Inc.\"],\"license\":\"Expat\"}]},{\"name\":\"Mesa Wayland protocols\",\"parts\":[{\"files\":[\"thirdparty/wayland-protocols/mesa/wayland-drm.xml\"],\"copyright\":[\"2008-2011, Kristian Høgsberg\",\"2010-2011, Intel Corporation\"],\"license\":\"X11\"}]},{\"name\":\"Wslay\",\"parts\":[{\"files\":[\"thirdparty/wslay/*\"],\"copyright\":[\"2011, 2012, 2015, Tatsuhiro Tsujikawa\"],\"license\":\"Expat\"}]},{\"name\":\"xatlas\",\"parts\":[{\"files\":[\"thirdparty/xatlas/*\"],\"copyright\":[\"2018-2020, Jonathan Young\",\"2013, Thekla, Inc\",\"2006, NVIDIA Corporation, Ignacio Castano\"],\"license\":\"Expat\"}]},{\"name\":\"zlib\",\"parts\":[{\"files\":[\"thirdparty/zlib/*\"],\"copyright\":[\"1995-2026, Jean-loup Gailly and Mark Adler\"],\"license\":\"Zlib\"}]},{\"name\":\"Zstandard\",\"parts\":[{\"files\":[\"thirdparty/zstd/*\"],\"copyright\":[\"Meta Platforms, Inc. and affiliates.\"],\"license\":\"BSD-3-clause\"}]}]";
const ENGINE_METADATA_DONORS_JSON = "{\"patrons\":[\"Scorewarrior <https://scwr.gg/godot>\"],\"platinum_sponsors\":[\"JetBrains <https://www.jetbrains.com/lp/rider-godot/>\",\"V-Sekai <https://github.com/V-Sekai>\",\"W4 Games <https://w4games.com/>\"],\"gold_sponsors\":[\"Arm <https://www.arm.com/>\",\"Mega Crit <https://www.megacrit.com/>\",\"Prehensile Tales <https://prehensile-tales.com>\",\"Robot Gentleman <http://robotgentleman.com/>\"],\"silver_sponsors\":[\"Bippinbits <https://bippinbits.com/>\",\"Blobfish Games <https://www.blobfishgames.com/>\",\"Broken Rules <https://brokenrul.es>\",\"Chasing Carrots <https://www.chasing-carrots.com>\",\"Copia Wealth Studios <https://copiawealthstudios.com/>\",\"Evil Trout Inc. <https://eviltrout.com/>\",\"Games by Malcs <https://gamesbymalcs.com/>\",\"LoadComplete <https://loadcomplete.com/>\",\"Null <https://null.com/>\",\"Playful Studios <https://playfulstudios.com/>\",\"Re-Logic <https://re-logic.com/>\",\"Sentry <https://sentry.io/welcome/?utm_source=godotengine&utm_medium=paid-community&utm_campaign=gaming-fy26q3-evergreen&utm_content=static-ad-godot-eng-sponsor-trysentry>\"],\"diamond_members\":[\"Acerola <https://www.youtube.com/@Acerola_t>\",\"ASIFA-Hollywood <https://www.asifa-hollywood.org/>\",\"Christina Coffin <https://bsky.app/profile/christinacoffin.bsky.social>\",\"Kanda <https://www.kanda.dk>\",\"Petr Kharitonov <https://petrkharitonov.com/>\",\"Sylv <https://rankith.itch.io/unnamed-space-idle-prototype>\",\"And 1 anonymous donor\"],\"titanium_members\":[\"Adriaan de Jongh <https://adriaan.games>\",\"Basically Games\",\"D" +
  "eloryan <https://www.deloryan.com/>\",\"Draknek & Friends <https://www.draknek.org/>\",\"Eugene Denisenko <https://craft.sc/>\",\"Garry Newman\",\"Justo Delgado Baudí <https://portfolio.mrcdk.com/>\",\"Kenney <https://kenney.nl/>\",\"Lucid Silence Games\",\"Megafauna Games <https://www.megafauna.games/>\",\"Midjiwan AB <https://www.midjiwan.com>\",\"NekTek Games <https://nektek.games/>\",\"Patrick Curry <https://patrickcurry.com/>\",\"PolyMars <https://youtube.com/@PolyMarsLIVE>\",\"Purple Moss Collectors <https://purplemosscollectors.com>\",\"RPG in a Box <https://www.rpginabox.com>\",\"Tiago Magalhães <https://azerkail.github.io/>\",\"TrampolineTales <https://TrampolineTales.com/>\",\"And 1 anonymous donor\"],\"platinum_members\":[\"@reilaos\",\"Austin Hackett\",\"BlockImperiumGames (BIG)\",\"Bytten Studio\",\"Caspar Kleijne\",\"Christopher Shifflett\",\"Cody Bentley\",\"Cristian P.\",\"Daniel Cooper\",\"Darrin Massena\",\"DrDeadlock\",\"Emergo Entertainment\",\"Eric Burns\",\"Fabio Alessandrelli\",\"Francis Nguyen\",\"Fresh Fineapple\",\"GrammAcc\",\"HP van Braam\",\"Huge Workshop\",\"iCommitGames\",\"Jason Hamilton\",\"Jeremy Blouir\",\"Jonah Stich\",\"Josh Anthony\",\"k1r4n8\",\"Ludvig Temperli Risan\",\"Matthew Ekenstedt\",\"Memories in 8Bit\",\"Mike King\",\"Neal Gompa (Conan Kudo)\",\"Nikita Blizniuk\",\"Raptor85\",\"Rémi Verschelde\",\"Ryan Heath\",\"Sacha & Solène Waked\",\"ShikadiGum\",\"Silver Creek Entertainment\",\"Stephan Kessler\",\"Stephen Rice\",\"theysayheygreg\",\"Walaber Entertainment\",\"And 8 anonymous donors\"],\"gold_members\":[\"2 Nerdy Nerds\",\"73unny\",\"80px\",\"A. Friedm" +
  "an\",\"Abigail F.\",\"Admiral Potato\",\"Ajat BlackSun\",\"Alex177Alex\",\"alMoo Games\",\"Alnis Smidchens\",\"Alva Majo\",\"Ammerfest\",\"Amritpal Gill\",\"Andrea Monzini\",\"AndreasOM\",\"Andrew Eiche\",\"Andrew Zah\",\"Anfinor Games\",\"Ariya Studio\",\"Asher Glick\",\"Axthelm\",\"BangTheWall\",\"Ben Rog-Wilhelm\",\"Ben Sarsgard [Final Screw]\",\"Benito\",\"Benjamin Bridges\",\"Bryce Dixon\",\"Bäckdahl\",\"c64cosmin\",\"Carl van der Geest\",\"Carlo Cabanilla\",\"Carlo del Mundo\",\"Chaff Games\",\"Chamber of Light, Flower and Essence Incorporated*\",\"Chet Faliszek\",\"Chocolate Software\",\"Chris Backas\",\"Christian Mauduit\",\"Christian Sueiras\",\"Christine Elisabeth Koppel\",\"Cindy Trieu\",\"Codex404\",\"Conquintor\",\"cora\",\"Corey Robinson\",\"Crni Medved\",\"Daniel Eichler\",\"Daniel Krafft\",\"David Gehrig\",\"David Snopek\",\"Deakcor\",\"Delton Ding\",\"DIGITAL ILIAD\",\"Disco Cat\",\"Distorted Realities\",\"DitherDream\",\"Dominic Harris\",\"Dominik Frizel\",\"Don't You Know Who I Am? Inc.\",\"Dosimada\",\"DullyDev\",\"Dustuu\",\"Dylan Dromard\",\"Eamonn Irvine\",\"Edelweiss\",\"eelSkillz\",\"Ends\",\"Eric Brand\",\"Fail Forward Games\",\"Faisal Al-Kubaisi (QatariGameDev)\",\"Felix Adam\",\"FeralBytes\",\"Frozen Fractal\",\"GeoScene\",\"GlassBrick\",\"Going Loud Studios\",\"Grau\",\"Grzegorz Wereszko\",\"Guangzhou Lingchan\",\"Hampas\",\"hiulit\",\"Holly Stubbs\",\"Huedeane\",\"Illyan\",\"Immaculate Lift Studio\",\"insomniacKoala\",\"Intrepid Marmot LLC\",\"Ione 15\",\"Isaac Clerencia\",\"Isaac Marovitz\",\"Isaac W\",\"Ivan Tabashki\",\"jakemiki\",\"Jason Cawood\",\"JAX691\",\"jeff compas\",\"Jeff Hungerford\",\"Jesús Chicharro\",\"JezerM\",\"Johan" +
  "nes Wuensch\",\"John Anders Stav\",\"John Brown\",\"Jonas Yamazaki\",\"Jonathan\",\"Jonathan Bass\",\"Jordan Chap\",\"Josh Jones\",\"Joshua OddBloom\",\"José Canepa\",\"Julian Todd\",\"Justin Laster\",\"Justin Sasso\",\"Kagia Benjamin\",\"Kalydi Balázs\",\"KAR Games\",\"Karl Bittner\",\"Kevin Morrell\",\"KOGA Mitsuhiro (@shiena)\",\"korinVR\",\"Kostya Stankevych\",\"Kristian Kriehl\",\"KyletheDab\",\"Lars Thießen\",\"LavishBehemoth\",\"Lee Ingram\",\"Leo Fruehstueck\",\"Lisandro Lorea (Red Mage Games)\",\"Logan Apple\",\"Los Lecheros Maincreros\",\"LoveCraftStudio.AI\",\"Luca Junge\",\"Luca Vazzano\",\"Luke_Username\",\"Lyaaaaa Games\",\"m1n1ster\",\"Madison Nicole Videogames\",\"Manul Opus\",\"Mara Huldra\",\"Mara Huldra\",\"Marcos Vinícius Marcon (Krakaton Games)\",\"Marek Belski\",\"Maskerade Games\",\"Matthias B.\",\"Meanwhile SRL\",\"Michael Alexsander\",\"Michael Gooch\",\"Miguel RS Gonçalves\",\"Mike Matthews\",\"Miles(Wedomi Games)\",\"Modus Ponens\",\"Moshe Harris\",\"Moth Soup\",\"Mr. Byte\",\"Nassor Paulino da Silva\",\"NEKERAFA\",\"nezticle\",\"Nicolas Everhart\",\"Niklas Wahrman\",\"Nitzan Bueno\",\"NojuHD\",\"NotNet\",\"Officine Pixel\",\"ohanaya3\",\"Okatima AB\",\"ole-luk-oje\",\"Oscar Robin\",\"Osirisa\",\"osje44\",\"ovym\",\"Parade of Rain\",\"Patrick Forringer\",\"Patrick Traynor\",\"Paul Bettner\",\"PeakMaven - Stefan Langwald\",\"Pete Goodwin\",\"Peter Langmayr\",\"Petr Maláč\",\"Phobos001\",\"pirey\",\"Péter Horváth-Lázár\",\"Rafa Laguna\",\"re:thinc\",\"RedEye Games\",\"Reid Hannaford\",\"Request\",\"Ric Janus Sapasap\",\"Richard Ivánek\",\"Robin Six\",\"Rodz Labs\",\"Roelof Pieters\",\"Ronny Mühle\",\"Rubén Rüger\",\"Samuel Judd\",\"San" +
  "ti_FC\",\"shazzner\",\"Sheeta Games\",\"Shifty The Dev\",\"Shiny Shinken\",\"Skie Radscale\",\"Sofox\",\"Space Kraken Studios\",\"Spencer Chang\",\"Spoony Panda\",\"Stormbrew\",\"Tanner Storment\",\"tenuki\",\"Terry Cavanagh\",\"terry kasey\",\"ThatGamer\",\"Thomas Kurz\",\"Thomas Lobig\",\"Tobias Bocanegra\",\"Tom Langwaldt\",\"Trevor Slocum\",\"tukon\",\"Twirlin' Curtis\",\"Uriel Campos\",\"Vincent Foulon\",\"Vivian Rodríguez Saseta\",\"Vojtech Lacina\",\"Watchinofoye\",\"Xelarender\",\"zikes\",\"Zoey Smith\",\"嗯大爷\",\"And 117 anonymous donors\"]}";
const ENGINE_METADATA_LICENSES_JSON = "{\"Apache-2.0\":\"Apache License\\nVersion 2.0, January 2004\\nhttp://www.apache.org/licenses/\\n\\nTERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION\\n\\n1. Definitions.\\n\\n\\\"License\\\" shall mean the terms and conditions for use, reproduction,\\nand distribution as defined by Sections 1 through 9 of this document.\\n\\n\\\"Licensor\\\" shall mean the copyright owner or entity authorized by\\nthe copyright owner that is granting the License.\\n\\n\\\"Legal Entity\\\" shall mean the union of the acting entity and all\\nother entities that control, are controlled by, or are under common\\ncontrol with that entity. For the purposes of this definition,\\n\\\"control\\\" means (i) the power, direct or indirect, to cause the\\ndirection or management of such entity, whether by contract or\\notherwise, or (ii) ownership of fifty percent (50%) or more of the\\noutstanding shares, or (iii) beneficial ownership of such entity.\\n\\n\\\"You\\\" (or \\\"Your\\\") shall mean an individual or Legal Entity\\nexercising permissions granted by this License.\\n\\n\\\"Source\\\" form shall mean the preferred form for making modifications,\\nincluding but not limited to software source code, documentation\\nsource, and configuration files.\\n\\n\\\"Object\\\" form shall mean any form resulting from mechanical\\ntransformation or translation of a Source form, including but\\nnot limited to compiled object code, generated documentation,\\nand conversions to other media types.\\n\\n\\\"Work\\\" shall mean the work of authorship, whether in Source or\\nOb" +
  "ject form, made available under the License, as indicated by a\\ncopyright notice that is included in or attached to the work\\n(an example is provided in the Appendix below).\\n\\n\\\"Derivative Works\\\" shall mean any work, whether in Source or Object\\nform, that is based on (or derived from) the Work and for which the\\neditorial revisions, annotations, elaborations, or other modifications\\nrepresent, as a whole, an original work of authorship. For the purposes\\nof this License, Derivative Works shall not include works that remain\\nseparable from, or merely link (or bind by name) to the interfaces of,\\nthe Work and Derivative Works thereof.\\n\\n\\\"Contribution\\\" shall mean any work of authorship, including\\nthe original version of the Work and any modifications or additions\\nto that Work or Derivative Works thereof, that is intentionally\\nsubmitted to Licensor for inclusion in the Work by the copyright owner\\nor by an individual or Legal Entity authorized to submit on behalf of\\nthe copyright owner. For the purposes of this definition, \\\"submitted\\\"\\nmeans any form of electronic, verbal, or written communication sent\\nto the Licensor or its representatives, including but not limited to\\ncommunication on electronic mailing lists, source code control systems,\\nand issue tracking systems that are managed by, or on behalf of, the\\nLicensor for the purpose of discussing and improving the Work, but\\nexcluding communication that is conspicuously marked or otherwise\\ndesignated in writing b" +
  "y the copyright owner as \\\"Not a Contribution.\\\"\\n\\n\\\"Contributor\\\" shall mean Licensor and any individual or Legal Entity\\non behalf of whom a Contribution has been received by Licensor and\\nsubsequently incorporated within the Work.\\n\\n2. Grant of Copyright License. Subject to the terms and conditions of\\nthis License, each Contributor hereby grants to You a perpetual,\\nworldwide, non-exclusive, no-charge, royalty-free, irrevocable\\ncopyright license to reproduce, prepare Derivative Works of,\\npublicly display, publicly perform, sublicense, and distribute the\\nWork and such Derivative Works in Source or Object form.\\n\\n3. Grant of Patent License. Subject to the terms and conditions of\\nthis License, each Contributor hereby grants to You a perpetual,\\nworldwide, non-exclusive, no-charge, royalty-free, irrevocable\\n(except as stated in this section) patent license to make, have made,\\nuse, offer to sell, sell, import, and otherwise transfer the Work,\\nwhere such license applies only to those patent claims licensable\\nby such Contributor that are necessarily infringed by their\\nContribution(s) alone or by combination of their Contribution(s)\\nwith the Work to which such Contribution(s) was submitted. If You\\ninstitute patent litigation against any entity (including a\\ncross-claim or counterclaim in a lawsuit) alleging that the Work\\nor a Contribution incorporated within the Work constitutes direct\\nor contributory patent infringement, then any patent licenses\\ngranted to You u" +
  "nder this License for that Work shall terminate\\nas of the date such litigation is filed.\\n\\n4. Redistribution. You may reproduce and distribute copies of the\\nWork or Derivative Works thereof in any medium, with or without\\nmodifications, and in Source or Object form, provided that You\\nmeet the following conditions:\\n\\n(a) You must give any other recipients of the Work or\\nDerivative Works a copy of this License; and\\n\\n(b) You must cause any modified files to carry prominent notices\\nstating that You changed the files; and\\n\\n(c) You must retain, in the Source form of any Derivative Works\\nthat You distribute, all copyright, patent, trademark, and\\nattribution notices from the Source form of the Work,\\nexcluding those notices that do not pertain to any part of\\nthe Derivative Works; and\\n\\n(d) If the Work includes a \\\"NOTICE\\\" text file as part of its\\ndistribution, then any Derivative Works that You distribute must\\ninclude a readable copy of the attribution notices contained\\nwithin such NOTICE file, excluding those notices that do not\\npertain to any part of the Derivative Works, in at least one\\nof the following places: within a NOTICE text file distributed\\nas part of the Derivative Works; within the Source form or\\ndocumentation, if provided along with the Derivative Works; or,\\nwithin a display generated by the Derivative Works, if and\\nwherever such third-party notices normally appear. The contents\\nof the NOTICE file are for informational purposes only and\\ndo not" +
  " modify the License. You may add Your own attribution\\nnotices within Derivative Works that You distribute, alongside\\nor as an addendum to the NOTICE text from the Work, provided\\nthat such additional attribution notices cannot be construed\\nas modifying the License.\\n\\nYou may add Your own copyright statement to Your modifications and\\nmay provide additional or different license terms and conditions\\nfor use, reproduction, or distribution of Your modifications, or\\nfor any such Derivative Works as a whole, provided Your use,\\nreproduction, and distribution of the Work otherwise complies with\\nthe conditions stated in this License.\\n\\n5. Submission of Contributions. Unless You explicitly state otherwise,\\nany Contribution intentionally submitted for inclusion in the Work\\nby You to the Licensor shall be under the terms and conditions of\\nthis License, without any additional terms or conditions.\\nNotwithstanding the above, nothing herein shall supersede or modify\\nthe terms of any separate license agreement you may have executed\\nwith Licensor regarding such Contributions.\\n\\n6. Trademarks. This License does not grant permission to use the trade\\nnames, trademarks, service marks, or product names of the Licensor,\\nexcept as required for reasonable and customary use in describing the\\norigin of the Work and reproducing the content of the NOTICE file.\\n\\n7. Disclaimer of Warranty. Unless required by applicable law or\\nagreed to in writing, Licensor provides the Work (and each\\n" +
  "Contributor provides its Contributions) on an \\\"AS IS\\\" BASIS,\\nWITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or\\nimplied, including, without limitation, any warranties or conditions\\nof TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A\\nPARTICULAR PURPOSE. You are solely responsible for determining the\\nappropriateness of using or redistributing the Work and assume any\\nrisks associated with Your exercise of permissions under this License.\\n\\n8. Limitation of Liability. In no event and under no legal theory,\\nwhether in tort (including negligence), contract, or otherwise,\\nunless required by applicable law (such as deliberate and grossly\\nnegligent acts) or agreed to in writing, shall any Contributor be\\nliable to You for damages, including any direct, indirect, special,\\nincidental, or consequential damages of any character arising as a\\nresult of this License or out of the use or inability to use the\\nWork (including but not limited to damages for loss of goodwill,\\nwork stoppage, computer failure or malfunction, or any and all\\nother commercial damages or losses), even if such Contributor\\nhas been advised of the possibility of such damages.\\n\\n9. Accepting Warranty or Additional Liability. While redistributing\\nthe Work or Derivative Works thereof, You may choose to offer,\\nand charge a fee for, acceptance of support, warranty, indemnity,\\nor other liability obligations and/or rights consistent with this\\nLicense. However, in accepting such obliga" +
  "tions, You may act only\\non Your own behalf and on Your sole responsibility, not on behalf\\nof any other Contributor, and only if You agree to indemnify,\\ndefend, and hold each Contributor harmless for any liability\\nincurred by, or claims asserted against, such Contributor by reason\\nof your accepting any such warranty or additional liability.\\n\\nEND OF TERMS AND CONDITIONS\\n\\nAPPENDIX: How to apply the Apache License to your work.\\n\\nTo apply the Apache License to your work, attach the following\\nboilerplate notice, with the fields enclosed by brackets \\\"[]\\\"\\nreplaced with your own identifying information. (Don't include\\nthe brackets!)  The text should be enclosed in the appropriate\\ncomment syntax for the file format. We also recommend that a\\nfile or class name and description of purpose be included on the\\nsame \\\"printed page\\\" as the copyright notice for easier\\nidentification within third-party archives.\\n\\nCopyright [yyyy] [name of copyright owner]\\n\\nLicensed under the Apache License, Version 2.0 (the \\\"License\\\");\\nyou may not use this file except in compliance with the License.\\nYou may obtain a copy of the License at\\n\\nhttp://www.apache.org/licenses/LICENSE-2.0\\n\\nUnless required by applicable law or agreed to in writing, software\\ndistributed under the License is distributed on an \\\"AS IS\\\" BASIS,\\nWITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\\nSee the License for the specific language governing permissions and\\nlimitations under the" +
  " License.\\n\",\"BSD-2-clause\":\"Redistribution and use in source and binary forms, with or without\\nmodification, are permitted provided that the following conditions are met:\\n\\n* Redistributions of source code must retain the above copyright notice, this\\nlist of conditions and the following disclaimer.\\n\\n* Redistributions in binary form must reproduce the above copyright notice,\\nthis list of conditions and the following disclaimer in the documentation\\nand/or other materials provided with the distribution.\\n\\nTHIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS \\\"AS IS\\\" AND\\nANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED\\nWARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE\\nDISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE\\nFOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL\\nDAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR\\nSERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER\\nCAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,\\nOR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE\\nOF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.\\n\",\"BSD-3-clause\":\"Redistribution and use in source and binary forms, with or without\\nmodification, are permitted provided that the following conditions\\nare met:\\n\\n1. Redistributions of source code must retain the" +
  " above copyright\\nnotice, this list of conditions and the following disclaimer.\\n\\n2. Redistributions in binary form must reproduce the above copyright\\nnotice, this list of conditions and the following disclaimer in the\\ndocumentation and/or other materials provided with the distribution.\\n\\n3. Neither the name of the copyright holder nor the names of its\\ncontributors may be used to endorse or promote products derived from\\nthis software without specific prior written permission.\\n\\nTHIS SOFTWARE IS PROVIDED BY THE REGENTS AND CONTRIBUTORS ``AS IS'' AND\\nANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE\\nIMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE\\nARE DISCLAIMED.  IN NO EVENT SHALL THE REGENTS OR CONTRIBUTORS BE LIABLE\\nFOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL\\nDAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS\\nOR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION)\\nHOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT\\nLIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY\\nOUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF\\nSUCH DAMAGE.\\n\",\"BSL-1.0\":\"Boost Software License - Version 1.0 - August 17th, 2003\\n\\nPermission is hereby granted, free of charge, to any person or organization\\nobtaining a copy of the software and accompanying documentation covered by\\nthis license (the \\\"Software\\\") t" +
  "o use, reproduce, display, distribute,\\nexecute, and transmit the Software, and to prepare derivative works of the\\nSoftware, and to permit third-parties to whom the Software is furnished to\\ndo so, all subject to the following:\\n\\nThe copyright notices in the Software and this entire statement, including\\nthe above license grant, this restriction and the following disclaimer,\\nmust be included in all copies of the Software, in whole or in part, and\\nall derivative works of the Software, unless such copies or derivative\\nworks are solely in the form of machine-executable object code generated by\\na source language processor.\\n\\nTHE SOFTWARE IS PROVIDED \\\"AS IS\\\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\\nFITNESS FOR A PARTICULAR PURPOSE, TITLE AND NON-INFRINGEMENT. IN NO EVENT\\nSHALL THE COPYRIGHT HOLDERS OR ANYONE DISTRIBUTING THE SOFTWARE BE LIABLE\\nFOR ANY DAMAGES OR OTHER LIABILITY, WHETHER IN CONTRACT, TORT OR OTHERWISE,\\nARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER\\nDEALINGS IN THE SOFTWARE.\\n\",\"CC0-1.0\":\"CC0 1.0 Universal\\n\\nStatement of Purpose\\n\\nThe laws of most jurisdictions throughout the world automatically confer\\nexclusive Copyright and Related Rights (defined below) upon the creator and\\nsubsequent owner(s) (each and all, an \\\"owner\\\") of an original work of\\nauthorship and/or a database (each, a \\\"Work\\\").\\n\\nCertain owners wish to permanently relinquish t" +
  "hose rights to a Work for the\\npurpose of contributing to a commons of creative, cultural and scientific\\nworks (\\\"Commons\\\") that the public can reliably and without fear of later\\nclaims of infringement build upon, modify, incorporate in other works, reuse\\nand redistribute as freely as possible in any form whatsoever and for any\\npurposes, including without limitation commercial purposes. These owners may\\ncontribute to the Commons to promote the ideal of a free culture and the\\nfurther production of creative, cultural and scientific works, or to gain\\nreputation or greater distribution for their Work in part through the use and\\nefforts of others.\\n\\nFor these and/or other purposes and motivations, and without any expectation\\nof additional consideration or compensation, the person associating CC0 with a\\nWork (the \\\"Affirmer\\\"), to the extent that he or she is an owner of Copyright\\nand Related Rights in the Work, voluntarily elects to apply CC0 to the Work\\nand publicly distribute the Work under its terms, with knowledge of his or her\\nCopyright and Related Rights in the Work and the meaning and intended legal\\neffect of CC0 on those rights.\\n\\n1. Copyright and Related Rights. A Work made available under CC0 may be\\nprotected by copyright and related or neighboring rights (\\\"Copyright and\\nRelated Rights\\\"). Copyright and Related Rights include, but are not limited\\nto, the following:\\n\\ni. the right to reproduce, adapt, distribute, perform, display, communicate,\\nand t" +
  "ranslate a Work;\\n\\nii. moral rights retained by the original author(s) and/or performer(s);\\n\\niii. publicity and privacy rights pertaining to a person's image or likeness\\ndepicted in a Work;\\n\\niv. rights protecting against unfair competition in regards to a Work,\\nsubject to the limitations in paragraph 4(a), below;\\n\\nv. rights protecting the extraction, dissemination, use and reuse of data in\\na Work;\\n\\nvi. database rights (such as those arising under Directive 96/9/EC of the\\nEuropean Parliament and of the Council of 11 March 1996 on the legal\\nprotection of databases, and under any national implementation thereof,\\nincluding any amended or successor version of such directive); and\\n\\nvii. other similar, equivalent or corresponding rights throughout the world\\nbased on applicable law or treaty, and any national implementations thereof.\\n\\n2. Waiver. To the greatest extent permitted by, but not in contravention of,\\napplicable law, Affirmer hereby overtly, fully, permanently, irrevocably and\\nunconditionally waives, abandons, and surrenders all of Affirmer's Copyright\\nand Related Rights and associated claims and causes of action, whether now\\nknown or unknown (including existing as well as future claims and causes of\\naction), in the Work (i) in all territories worldwide, (ii) for the maximum\\nduration provided by applicable law or treaty (including future time\\nextensions), (iii) in any current or future medium and for any number of\\ncopies, and (iv) for any purpose " +
  "whatsoever, including without limitation\\ncommercial, advertising or promotional purposes (the \\\"Waiver\\\"). Affirmer makes\\nthe Waiver for the benefit of each member of the public at large and to the\\ndetriment of Affirmer's heirs and successors, fully intending that such Waiver\\nshall not be subject to revocation, rescission, cancellation, termination, or\\nany other legal or equitable action to disrupt the quiet enjoyment of the Work\\nby the public as contemplated by Affirmer's express Statement of Purpose.\\n\\n3. Public License Fallback. Should any part of the Waiver for any reason be\\njudged legally invalid or ineffective under applicable law, then the Waiver\\nshall be preserved to the maximum extent permitted taking into account\\nAffirmer's express Statement of Purpose. In addition, to the extent the Waiver\\nis so judged Affirmer hereby grants to each affected person a royalty-free,\\nnon transferable, non sublicensable, non exclusive, irrevocable and\\nunconditional license to exercise Affirmer's Copyright and Related Rights in\\nthe Work (i) in all territories worldwide, (ii) for the maximum duration\\nprovided by applicable law or treaty (including future time extensions), (iii)\\nin any current or future medium and for any number of copies, and (iv) for any\\npurpose whatsoever, including without limitation commercial, advertising or\\npromotional purposes (the \\\"License\\\"). The License shall be deemed effective as\\nof the date CC0 was applied by Affirmer to the Work. Should " +
  "any part of the\\nLicense for any reason be judged legally invalid or ineffective under\\napplicable law, such partial invalidity or ineffectiveness shall not\\ninvalidate the remainder of the License, and in such case Affirmer hereby\\naffirms that he or she will not (i) exercise any of his or her remaining\\nCopyright and Related Rights in the Work or (ii) assert any associated claims\\nand causes of action with respect to the Work, in either case contrary to\\nAffirmer's express Statement of Purpose.\\n\\n4. Limitations and Disclaimers.\\n\\na. No trademark or patent rights held by Affirmer are waived, abandoned,\\nsurrendered, licensed or otherwise affected by this document.\\n\\nb. Affirmer offers the Work as-is and makes no representations or warranties\\nof any kind concerning the Work, express, implied, statutory or otherwise,\\nincluding without limitation warranties of title, merchantability, fitness\\nfor a particular purpose, non infringement, or the absence of latent or\\nother defects, accuracy, or the present or absence of errors, whether or not\\ndiscoverable, all to the greatest extent permissible under applicable law.\\n\\nc. Affirmer disclaims responsibility for clearing rights of other persons\\nthat may apply to the Work or any use thereof, including without limitation\\nany person's Copyright and Related Rights in the Work. Further, Affirmer\\ndisclaims responsibility for obtaining any necessary consents, permissions\\nor other rights required for any use of the Work.\\n\\nd. Affi" +
  "rmer understands and acknowledges that Creative Commons is not a\\nparty to this document and has no duty or obligation with respect to this\\nCC0 or use of the Work.\\n\",\"CC-BY-4.0\":\"Creative Commons Attribution 4.0 International Public License\\n\\nBy exercising the Licensed Rights (defined below), You accept and agree\\nto be bound by the terms and conditions of this Creative Commons\\nAttribution 4.0 International Public License (\\\"Public\\nLicense\\\"). To the extent this Public License may be interpreted as a\\ncontract, You are granted the Licensed Rights in consideration of Your\\nacceptance of these terms and conditions, and the Licensor grants You\\nsuch rights in consideration of benefits the Licensor receives from\\nmaking the Licensed Material available under these terms and\\nconditions.\\n\\nSection 1 -- Definitions.\\n\\na. Adapted Material means material subject to Copyright and Similar\\nRights that is derived from or based upon the Licensed Material\\nand in which the Licensed Material is translated, altered,\\narranged, transformed, or otherwise modified in a manner requiring\\npermission under the Copyright and Similar Rights held by the\\nLicensor. For purposes of this Public License, where the Licensed\\nMaterial is a musical work, performance, or sound recording,\\nAdapted Material is always produced where the Licensed Material is\\nsynched in timed relation with a moving image.\\n\\nb. Adapter's License means the license You apply to Your Copyright\\nand Similar Rights in Your con" +
  "tributions to Adapted Material in\\naccordance with the terms and conditions of this Public License.\\n\\nc. Copyright and Similar Rights means copyright and/or similar rights\\nclosely related to copyright including, without limitation,\\nperformance, broadcast, sound recording, and Sui Generis Database\\nRights, without regard to how the rights are labeled or\\ncategorized. For purposes of this Public License, the rights\\nspecified in Section 2(b)(1)-(2) are not Copyright and Similar\\nRights.\\n\\nd. Effective Technological Measures means those measures that, in the\\nabsence of proper authority, may not be circumvented under laws\\nfulfilling obligations under Article 11 of the WIPO Copyright\\nTreaty adopted on December 20, 1996, and/or similar international\\nagreements.\\n\\ne. Exceptions and Limitations means fair use, fair dealing, and/or\\nany other exception or limitation to Copyright and Similar Rights\\nthat applies to Your use of the Licensed Material.\\n\\nf. Licensed Material means the artistic or literary work, database,\\nor other material to which the Licensor applied this Public\\nLicense.\\n\\ng. Licensed Rights means the rights granted to You subject to the\\nterms and conditions of this Public License, which are limited to\\nall Copyright and Similar Rights that apply to Your use of the\\nLicensed Material and that the Licensor has authority to license.\\n\\nh. Licensor means the individual(s) or entity(ies) granting rights\\nunder this Public License.\\n\\ni. Share means to provide m" +
  "aterial to the public by any means or\\nprocess that requires permission under the Licensed Rights, such\\nas reproduction, public display, public performance, distribution,\\ndissemination, communication, or importation, and to make material\\navailable to the public including in ways that members of the\\npublic may access the material from a place and at a time\\nindividually chosen by them.\\n\\nj. Sui Generis Database Rights means rights other than copyright\\nresulting from Directive 96/9/EC of the European Parliament and of\\nthe Council of 11 March 1996 on the legal protection of databases,\\nas amended and/or succeeded, as well as other essentially\\nequivalent rights anywhere in the world.\\n\\nk. You means the individual or entity exercising the Licensed Rights\\nunder this Public License. Your has a corresponding meaning.\\n\\nSection 2 -- Scope.\\n\\na. License grant.\\n\\n1. Subject to the terms and conditions of this Public License,\\nthe Licensor hereby grants You a worldwide, royalty-free,\\nnon-sublicensable, non-exclusive, irrevocable license to\\nexercise the Licensed Rights in the Licensed Material to:\\n\\na. reproduce and Share the Licensed Material, in whole or\\nin part; and\\n\\nb. produce, reproduce, and Share Adapted Material.\\n\\n2. Exceptions and Limitations. For the avoidance of doubt, where\\nExceptions and Limitations apply to Your use, this Public\\nLicense does not apply, and You do not need to comply with\\nits terms and conditions.\\n\\n3. Term. The term of this Public Lice" +
  "nse is specified in Section\\n6(a).\\n\\n4. Media and formats; technical modifications allowed. The\\nLicensor authorizes You to exercise the Licensed Rights in\\nall media and formats whether now known or hereafter created,\\nand to make technical modifications necessary to do so. The\\nLicensor waives and/or agrees not to assert any right or\\nauthority to forbid You from making technical modifications\\nnecessary to exercise the Licensed Rights, including\\ntechnical modifications necessary to circumvent Effective\\nTechnological Measures. For purposes of this Public License,\\nsimply making modifications authorized by this Section 2(a)\\n(4) never produces Adapted Material.\\n\\n5. Downstream recipients.\\n\\na. Offer from the Licensor -- Licensed Material. Every\\nrecipient of the Licensed Material automatically\\nreceives an offer from the Licensor to exercise the\\nLicensed Rights under the terms and conditions of this\\nPublic License.\\n\\nb. No downstream restrictions. You may not offer or impose\\nany additional or different terms or conditions on, or\\napply any Effective Technological Measures to, the\\nLicensed Material if doing so restricts exercise of the\\nLicensed Rights by any recipient of the Licensed\\nMaterial.\\n\\n6. No endorsement. Nothing in this Public License constitutes or\\nmay be construed as permission to assert or imply that You\\nare, or that Your use of the Licensed Material is, connected\\nwith, or sponsored, endorsed, or granted official status by,\\nthe Licensor or others" +
  " designated to receive attribution as\\nprovided in Section 3(a)(1)(A)(i).\\n\\nb. Other rights.\\n\\n1. Moral rights, such as the right of integrity, are not\\nlicensed under this Public License, nor are publicity,\\nprivacy, and/or other similar personality rights; however, to\\nthe extent possible, the Licensor waives and/or agrees not to\\nassert any such rights held by the Licensor to the limited\\nextent necessary to allow You to exercise the Licensed\\nRights, but not otherwise.\\n\\n2. Patent and trademark rights are not licensed under this\\nPublic License.\\n\\n3. To the extent possible, the Licensor waives any right to\\ncollect royalties from You for the exercise of the Licensed\\nRights, whether directly or through a collecting society\\nunder any voluntary or waivable statutory or compulsory\\nlicensing scheme. In all other cases the Licensor expressly\\nreserves any right to collect such royalties.\\n\\nSection 3 -- License Conditions.\\n\\nYour exercise of the Licensed Rights is expressly made subject to the\\nfollowing conditions.\\n\\na. Attribution.\\n\\n1. If You Share the Licensed Material (including in modified\\nform), You must:\\n\\na. retain the following if it is supplied by the Licensor\\nwith the Licensed Material:\\n\\ni. identification of the creator(s) of the Licensed\\nMaterial and any others designated to receive\\nattribution, in any reasonable manner requested by\\nthe Licensor (including by pseudonym if\\ndesignated);\\n\\nii. a copyright notice;\\n\\niii. a notice that refers to thi" +
  "s Public License;\\n\\niv. a notice that refers to the disclaimer of\\nwarranties;\\n\\nv. a URI or hyperlink to the Licensed Material to the\\nextent reasonably practicable;\\n\\nb. indicate if You modified the Licensed Material and\\nretain an indication of any previous modifications; and\\n\\nc. indicate the Licensed Material is licensed under this\\nPublic License, and include the text of, or the URI or\\nhyperlink to, this Public License.\\n\\n2. You may satisfy the conditions in Section 3(a)(1) in any\\nreasonable manner based on the medium, means, and context in\\nwhich You Share the Licensed Material. For example, it may be\\nreasonable to satisfy the conditions by providing a URI or\\nhyperlink to a resource that includes the required\\ninformation.\\n\\n3. If requested by the Licensor, You must remove any of the\\ninformation required by Section 3(a)(1)(A) to the extent\\nreasonably practicable.\\n\\n4. If You Share Adapted Material You produce, the Adapter's\\nLicense You apply must not prevent recipients of the Adapted\\nMaterial from complying with this Public License.\\n\\nSection 4 -- Sui Generis Database Rights.\\n\\nWhere the Licensed Rights include Sui Generis Database Rights that\\napply to Your use of the Licensed Material:\\n\\na. for the avoidance of doubt, Section 2(a)(1) grants You the right\\nto extract, reuse, reproduce, and Share all or a substantial\\nportion of the contents of the database;\\n\\nb. if You include all or a substantial portion of the database\\ncontents in a database in w" +
  "hich You have Sui Generis Database\\nRights, then the database in which You have Sui Generis Database\\nRights (but not its individual contents) is Adapted Material; and\\n\\nc. You must comply with the conditions in Section 3(a) if You Share\\nall or a substantial portion of the contents of the database.\\n\\nFor the avoidance of doubt, this Section 4 supplements and does not\\nreplace Your obligations under this Public License where the Licensed\\nRights include other Copyright and Similar Rights.\\n\\nSection 5 -- Disclaimer of Warranties and Limitation of Liability.\\n\\na. UNLESS OTHERWISE SEPARATELY UNDERTAKEN BY THE LICENSOR, TO THE\\nEXTENT POSSIBLE, THE LICENSOR OFFERS THE LICENSED MATERIAL AS-IS\\nAND AS-AVAILABLE, AND MAKES NO REPRESENTATIONS OR WARRANTIES OF\\nANY KIND CONCERNING THE LICENSED MATERIAL, WHETHER EXPRESS,\\nIMPLIED, STATUTORY, OR OTHER. THIS INCLUDES, WITHOUT LIMITATION,\\nWARRANTIES OF TITLE, MERCHANTABILITY, FITNESS FOR A PARTICULAR\\nPURPOSE, NON-INFRINGEMENT, ABSENCE OF LATENT OR OTHER DEFECTS,\\nACCURACY, OR THE PRESENCE OR ABSENCE OF ERRORS, WHETHER OR NOT\\nKNOWN OR DISCOVERABLE. WHERE DISCLAIMERS OF WARRANTIES ARE NOT\\nALLOWED IN FULL OR IN PART, THIS DISCLAIMER MAY NOT APPLY TO YOU.\\n\\nb. TO THE EXTENT POSSIBLE, IN NO EVENT WILL THE LICENSOR BE LIABLE\\nTO YOU ON ANY LEGAL THEORY (INCLUDING, WITHOUT LIMITATION,\\nNEGLIGENCE) OR OTHERWISE FOR ANY DIRECT, SPECIAL, INDIRECT,\\nINCIDENTAL, CONSEQUENTIAL, PUNITIVE, EXEMPLARY, OR OTHER LOSSES,\\nCOSTS, EXPENSES, OR DAMAGE" +
  "S ARISING OUT OF THIS PUBLIC LICENSE OR\\nUSE OF THE LICENSED MATERIAL, EVEN IF THE LICENSOR HAS BEEN\\nADVISED OF THE POSSIBILITY OF SUCH LOSSES, COSTS, EXPENSES, OR\\nDAMAGES. WHERE A LIMITATION OF LIABILITY IS NOT ALLOWED IN FULL OR\\nIN PART, THIS LIMITATION MAY NOT APPLY TO YOU.\\n\\nc. The disclaimer of warranties and limitation of liability provided\\nabove shall be interpreted in a manner that, to the extent\\npossible, most closely approximates an absolute disclaimer and\\nwaiver of all liability.\\n\\nSection 6 -- Term and Termination.\\n\\na. This Public License applies for the term of the Copyright and\\nSimilar Rights licensed here. However, if You fail to comply with\\nthis Public License, then Your rights under this Public License\\nterminate automatically.\\n\\nb. Where Your right to use the Licensed Material has terminated under\\nSection 6(a), it reinstates:\\n\\n1. automatically as of the date the violation is cured, provided\\nit is cured within 30 days of Your discovery of the\\nviolation; or\\n\\n2. upon express reinstatement by the Licensor.\\n\\nFor the avoidance of doubt, this Section 6(b) does not affect any\\nright the Licensor may have to seek remedies for Your violations\\nof this Public License.\\n\\nc. For the avoidance of doubt, the Licensor may also offer the\\nLicensed Material under separate terms or conditions or stop\\ndistributing the Licensed Material at any time; however, doing so\\nwill not terminate this Public License.\\n\\nd. Sections 1, 5, 6, 7, and 8 survive termina" +
  "tion of this Public\\nLicense.\\n\\nSection 7 -- Other Terms and Conditions.\\n\\na. The Licensor shall not be bound by any additional or different\\nterms or conditions communicated by You unless expressly agreed.\\n\\nb. Any arrangements, understandings, or agreements regarding the\\nLicensed Material not stated herein are separate from and\\nindependent of the terms and conditions of this Public License.\\n\\nSection 8 -- Interpretation.\\n\\na. For the avoidance of doubt, this Public License does not, and\\nshall not be interpreted to, reduce, limit, restrict, or impose\\nconditions on any use of the Licensed Material that could lawfully\\nbe made without permission under this Public License.\\n\\nb. To the extent possible, if any provision of this Public License is\\ndeemed unenforceable, it shall be automatically reformed to the\\nminimum extent necessary to make it enforceable. If the provision\\ncannot be reformed, it shall be severed from this Public License\\nwithout affecting the enforceability of the remaining terms and\\nconditions.\\n\\nc. No term or condition of this Public License will be waived and no\\nfailure to comply consented to unless expressly agreed to by the\\nLicensor.\\n\\nd. Nothing in this Public License constitutes or may be interpreted\\nas a limitation upon, or waiver of, any privileges and immunities\\nthat apply to the Licensor or You, including from the legal\\nprocesses of any jurisdiction or authority.\\n\",\"Expat\":\"Permission is hereby granted, free of charge, to any pers" +
  "on obtaining\\na copy of this software and associated documentation files (the\\n\\\"Software\\\"), to deal in the Software without restriction, including\\nwithout limitation the rights to use, copy, modify, merge, publish,\\ndistribute, sublicense, and/or sell copies of the Software, and to\\npermit persons to whom the Software is furnished to do so, subject to\\nthe following conditions:\\n\\nThe above copyright notice and this permission notice shall be\\nincluded in all copies or substantial portions of the Software.\\n\\nTHE SOFTWARE IS PROVIDED \\\"AS IS\\\", WITHOUT WARRANTY OF ANY KIND,\\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF\\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.\\nIN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY\\nCLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,\\nTORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE\\nSOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\\n\",\"glslang\":\"Here, glslang proper means core GLSL parsing, HLSL parsing, and SPIR-V code\\ngeneration. Glslang proper requires use of a number of licenses, one that covers\\npreprocessing and others that covers non-preprocessing.\\n\\nBison was removed long ago. You can build glslang from the source grammar,\\nusing tools of your choice, without using bison or any bison files.\\n\\nOther parts, outside of glslang proper, include:\\n\\n- gl_types.h, only needed for OpenGL-like reflection, and can be left out of\\na pa" +
  "rse and codegen project.  See it for its license.\\n\\n- update_glslang_sources.py, which is not part of the project proper and does\\nnot need to be used.\\n\\n- the SPIR-V \\\"remapper\\\", which is optional, but has the same license as\\nglslang proper\\n\\n- Google tests and SPIR-V tools, and anything in the external subdirectory\\nare external and optional; see them for their respective licenses.\\n\\n--------------------------------------------------------------------------------\\n\\nThe core of glslang-proper, minus the preprocessor is licenced as follows:\\n\\n--------------------------------------------------------------------------------\\n3-Clause BSD License\\n--------------------------------------------------------------------------------\\n\\nCopyright (C) 2015-2018 Google, Inc.\\nCopyright (C) <various other dates and companies>\\n\\nAll rights reserved.\\n\\nSee: <License: BSD-3-clause>.\\n\\n--------------------------------------------------------------------------------\\n2-Clause BSD License\\n--------------------------------------------------------------------------------\\n\\nCopyright 2020 The Khronos Group Inc\\n\\nSee: <License: BSD-2-clause>.\\n\\n--------------------------------------------------------------------------------\\nThe MIT License\\n--------------------------------------------------------------------------------\\n\\nCopyright 2020 The Khronos Group Inc\\n\\nSee: <License: Expat>.\\n\\n--------------------------------------------------------------------------------\\nAPACHE LICENSE," +
  " VERSION 2.0\\n--------------------------------------------------------------------------------\\n\\nSee: <License: Apache-2.0>.\\n\\n--------------------------------------------------------------------------------\\nGPL 3 with special bison exception\\n--------------------------------------------------------------------------------\\n\\nBison implementation for Yacc-like parsers in C\\n\\nCopyright (C) 1984, 1989-1990, 2000-2015 Free Software Foundation, Inc.\\n\\nThis program is free software: you can redistribute it and/or modify\\nit under the terms of the GNU General Public License as published by\\nthe Free Software Foundation, either version 3 of the License, or\\n(at your option) any later version.\\n\\nThis program is distributed in the hope that it will be useful,\\nbut WITHOUT ANY WARRANTY; without even the implied warranty of\\nMERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the\\nGNU General Public License for more details.\\n\\nYou should have received a copy of the GNU General Public License\\nalong with this program.  If not, see <https://www.gnu.org/licenses/>.\\n\\nAs a special exception, you may create a larger work that contains\\npart or all of the Bison parser skeleton and distribute that work\\nunder terms of your choice, so long as that work isn't itself a\\nparser generator using the skeleton or a modified version thereof\\nas a parser skeleton.  Alternatively, if you modify or redistribute\\nthe parser skeleton itself, you may (at your option) remove this\\nspecial except" +
  "ion, which will cause the skeleton and the resulting\\nBison output files to be licensed under the GNU General Public\\nLicense without this special exception.\\n\\nThis special exception was added by the Free Software Foundation in\\nversion 2.2 of Bison.\\n\\n--------------------------------------------------------------------------------\\n================================================================================\\n--------------------------------------------------------------------------------\\n\\nThe preprocessor has the core licenses stated above, plus an additional licence:\\n\\nCopyright (c) 2002, NVIDIA Corporation.\\n\\nNVIDIA Corporation(\\\"NVIDIA\\\") supplies this software to you in\\nconsideration of your agreement to the following terms, and your use,\\ninstallation, modification or redistribution of this NVIDIA software\\nconstitutes acceptance of these terms.  If you do not agree with these\\nterms, please do not use, install, modify or redistribute this NVIDIA\\nsoftware.\\n\\nIn consideration of your agreement to abide by the following terms, and\\nsubject to these terms, NVIDIA grants you a personal, non-exclusive\\nlicense, under NVIDIA's copyrights in this original NVIDIA software (the\\n\\\"NVIDIA Software\\\"), to use, reproduce, modify and redistribute the\\nNVIDIA Software, with or without modifications, in source and/or binary\\nforms; provided that if you redistribute the NVIDIA Software, you must\\nretain the copyright notice of NVIDIA, this notice and the following\\ntext an" +
  "d disclaimers in all such redistributions of the NVIDIA Software.\\nNeither the name, trademarks, service marks nor logos of NVIDIA\\nCorporation may be used to endorse or promote products derived from the\\nNVIDIA Software without specific prior written permission from NVIDIA.\\nExcept as expressly stated in this notice, no other rights or licenses\\nexpress or implied, are granted by NVIDIA herein, including but not\\nlimited to any patent rights that may be infringed by your derivative\\nworks or by other works in which the NVIDIA Software may be\\nincorporated. No hardware is licensed hereunder.\\n\\nTHE NVIDIA SOFTWARE IS BEING PROVIDED ON AN \\\"AS IS\\\" BASIS, WITHOUT\\nWARRANTIES OR CONDITIONS OF ANY KIND, EITHER EXPRESS OR IMPLIED,\\nINCLUDING WITHOUT LIMITATION, WARRANTIES OR CONDITIONS OF TITLE,\\nNON-INFRINGEMENT, MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR\\nITS USE AND OPERATION EITHER ALONE OR IN COMBINATION WITH OTHER\\nPRODUCTS.\\n\\nIN NO EVENT SHALL NVIDIA BE LIABLE FOR ANY SPECIAL, INDIRECT,\\nINCIDENTAL, EXEMPLARY, CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED\\nTO, LOST PROFITS; PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF\\nUSE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) OR ARISING IN ANY WAY\\nOUT OF THE USE, REPRODUCTION, MODIFICATION AND/OR DISTRIBUTION OF THE\\nNVIDIA SOFTWARE, HOWEVER CAUSED AND WHETHER UNDER THEORY OF CONTRACT,\\nTORT (INCLUDING NEGLIGENCE), STRICT LIABILITY OR OTHERWISE, EVEN IF\\nNVIDIA HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DA" +
  "MAGE.\\n\",\"FTL\":\"The FreeType Project LICENSE\\n----------------------------\\n\\n2006-Jan-27\\n\\nCopyright 1996-2002, 2006 by\\nDavid Turner, Robert Wilhelm, and Werner Lemberg\\n\\n\\n\\nIntroduction\\n============\\n\\nThe FreeType  Project is distributed in  several archive packages;\\nsome of them may contain, in addition to the FreeType font engine,\\nvarious tools and  contributions which rely on, or  relate to, the\\nFreeType Project.\\n\\nThis  license applies  to all  files found  in such  packages, and\\nwhich do not  fall under their own explicit  license.  The license\\naffects  thus  the  FreeType   font  engine,  the  test  programs,\\ndocumentation and makefiles, at the very least.\\n\\nThis  license   was  inspired  by  the  BSD,   Artistic,  and  IJG\\n(Independent JPEG  Group) licenses, which  all encourage inclusion\\nand  use of  free  software in  commercial  and freeware  products\\nalike.  As a consequence, its main points are that:\\n\\no We don't promise that this software works. However, we will be\\ninterested in any kind of bug reports. (`as is' distribution)\\n\\no You can  use this software for whatever you  want, in parts or\\nfull form, without having to pay us. (`royalty-free' usage)\\n\\no You may not pretend that  you wrote this software.  If you use\\nit, or  only parts of it,  in a program,  you must acknowledge\\nsomewhere  in  your  documentation  that  you  have  used  the\\nFreeType code. (`credits')\\n\\nWe  specifically  permit  and  encourage  the  inclusion  of  this\\n" +
  "software, with  or without modifications,  in commercial products.\\nWe  disclaim  all warranties  covering  The  FreeType Project  and\\nassume no liability related to The FreeType Project.\\n\\n\\nFinally,  many  people  asked  us  for  a  preferred  form  for  a\\ncredit/disclaimer to use in compliance with this license.  We thus\\nencourage you to use the following text:\\n\\n\\\"\\\"\\\"\\nPortions of this software are copyright Â© <year> The FreeType\\nProject (https://freetype.org).  All rights reserved.\\n\\\"\\\"\\\"\\n\\nPlease replace <year> with the value from the FreeType version you\\nactually use.\\n\\n\\nLegal Terms\\n===========\\n\\n0. Definitions\\n--------------\\n\\nThroughout this license,  the terms `package', `FreeType Project',\\nand  `FreeType  archive' refer  to  the  set  of files  originally\\ndistributed  by the  authors  (David Turner,  Robert Wilhelm,  and\\nWerner Lemberg) as the `FreeType Project', be they named as alpha,\\nbeta or final release.\\n\\n`You' refers to  the licensee, or person using  the project, where\\n`using' is a generic term including compiling the project's source\\ncode as  well as linking it  to form a  `program' or `executable'.\\nThis  program is  referred to  as  `a program  using the  FreeType\\nengine'.\\n\\nThis  license applies  to all  files distributed  in  the original\\nFreeType  Project,   including  all  source   code,  binaries  and\\ndocumentation,  unless  otherwise  stated   in  the  file  in  its\\noriginal, unmodified form as  distributed in the origi" +
  "nal archive.\\nIf you are  unsure whether or not a particular  file is covered by\\nthis license, you must contact us to verify this.\\n\\nThe FreeType  Project is copyright (C) 1996-2000  by David Turner,\\nRobert Wilhelm, and Werner Lemberg.  All rights reserved except as\\nspecified below.\\n\\n1. No Warranty\\n--------------\\n\\nTHE FREETYPE PROJECT  IS PROVIDED `AS IS' WITHOUT  WARRANTY OF ANY\\nKIND, EITHER  EXPRESS OR IMPLIED,  INCLUDING, BUT NOT  LIMITED TO,\\nWARRANTIES  OF  MERCHANTABILITY   AND  FITNESS  FOR  A  PARTICULAR\\nPURPOSE.  IN NO EVENT WILL ANY OF THE AUTHORS OR COPYRIGHT HOLDERS\\nBE LIABLE  FOR ANY DAMAGES CAUSED  BY THE USE OR  THE INABILITY TO\\nUSE, OF THE FREETYPE PROJECT.\\n\\n2. Redistribution\\n-----------------\\n\\nThis  license  grants  a  worldwide, royalty-free,  perpetual  and\\nirrevocable right  and license to use,  execute, perform, compile,\\ndisplay,  copy,   create  derivative  works   of,  distribute  and\\nsublicense the  FreeType Project (in  both source and  object code\\nforms)  and  derivative works  thereof  for  any  purpose; and  to\\nauthorize others  to exercise  some or all  of the  rights granted\\nherein, subject to the following conditions:\\n\\no Redistribution of  source code  must retain this  license file\\n(`FTL.TXT') unaltered; any  additions, deletions or changes to\\nthe original  files must be clearly  indicated in accompanying\\ndocumentation.   The  copyright   notices  of  the  unaltered,\\noriginal  files must  be  preserved in  all  cop" +
  "ies of  source\\nfiles.\\n\\no Redistribution in binary form must provide a  disclaimer  that\\nstates  that  the software is based in part of the work of the\\nFreeType Team,  in  the  distribution  documentation.  We also\\nencourage you to put an URL to the FreeType web page  in  your\\ndocumentation, though this isn't mandatory.\\n\\nThese conditions  apply to any  software derived from or  based on\\nthe FreeType Project,  not just the unmodified files.   If you use\\nour work, you  must acknowledge us.  However, no  fee need be paid\\nto us.\\n\\n3. Advertising\\n--------------\\n\\nNeither the  FreeType authors and  contributors nor you  shall use\\nthe name of the  other for commercial, advertising, or promotional\\npurposes without specific prior written permission.\\n\\nWe suggest,  but do not require, that  you use one or  more of the\\nfollowing phrases to refer  to this software in your documentation\\nor advertising  materials: `FreeType Project',  `FreeType Engine',\\n`FreeType library', or `FreeType Distribution'.\\n\\nAs  you have  not signed  this license,  you are  not  required to\\naccept  it.   However,  as  the FreeType  Project  is  copyrighted\\nmaterial, only  this license, or  another one contracted  with the\\nauthors, grants you  the right to use, distribute,  and modify it.\\nTherefore,  by  using,  distributing,  or modifying  the  FreeType\\nProject, you indicate that you understand and accept all the terms\\nof this license.\\n\\n4. Contacts\\n-----------\\n\\nThere are two maili" +
  "ng lists related to FreeType:\\n\\no freetype@nongnu.org\\n\\nDiscusses general use and applications of FreeType, as well as\\nfuture and  wanted additions to the  library and distribution.\\nIf  you are looking  for support,  start in  this list  if you\\nhaven't found anything to help you in the documentation.\\n\\no freetype-devel@nongnu.org\\n\\nDiscusses bugs,  as well  as engine internals,  design issues,\\nspecific licenses, porting, etc.\\n\\nOur home page can be found at\\n\\nhttps://freetype.org\\n\",\"HarfBuzz\":\"HarfBuzz is licensed under the so-called \\\"Old MIT\\\" license.  Details follow.\\nFor parts of HarfBuzz that are licensed under different licenses see individual\\nfiles names COPYING in subdirectories where applicable.\\n\\nCopyright (C) 2010,2011,2012,2013,2014,2015,2016,2017,2018,2019,2020  Google, Inc.\\nCopyright (C) 2018,2019,2020  Ebrahim Byagowi\\nCopyright (C) 2019,2020  Facebook, Inc.\\nCopyright (C) 2012  Mozilla Foundation\\nCopyright (C) 2011  Codethink Limited\\nCopyright (C) 2008,2010  Nokia Corporation and/or its subsidiary(-ies)\\nCopyright (C) 2009  Keith Stribley\\nCopyright (C) 2009  Martin Hosken and SIL International\\nCopyright (C) 2007  Chris Wilson\\nCopyright (C) 2005,2006,2020,2021  Behdad Esfahbod\\nCopyright (C) 2005  David Turner\\nCopyright (C) 2004,2007,2008,2009,2010  Red Hat, Inc.\\nCopyright (C) 1998-2004  David Turner and Werner Lemberg\\n\\nFor full copyright notices consult the individual files in the package.\\n\\n\\nPermission is hereby granted, without writ" +
  "ten agreement and without\\nlicense or royalty fees, to use, copy, modify, and distribute this\\nsoftware and its documentation for any purpose, provided that the\\nabove copyright notice and the following two paragraphs appear in\\nall copies of this software.\\n\\nIN NO EVENT SHALL THE COPYRIGHT HOLDER BE LIABLE TO ANY PARTY FOR\\nDIRECT, INDIRECT, SPECIAL, INCIDENTAL, OR CONSEQUENTIAL DAMAGES\\nARISING OUT OF THE USE OF THIS SOFTWARE AND ITS DOCUMENTATION, EVEN\\nIF THE COPYRIGHT HOLDER HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH\\nDAMAGE.\\n\\nTHE COPYRIGHT HOLDER SPECIFICALLY DISCLAIMS ANY WARRANTIES, INCLUDING,\\nBUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND\\nFITNESS FOR A PARTICULAR PURPOSE.  THE SOFTWARE PROVIDED HEREUNDER IS\\nON AN \\\"AS IS\\\" BASIS, AND THE COPYRIGHT HOLDER HAS NO OBLIGATION TO\\nPROVIDE MAINTENANCE, SUPPORT, UPDATES, ENHANCEMENTS, OR MODIFICATIONS.\\n\",\"IJG\":\"The authors make NO WARRANTY or representation, either express or implied,\\nwith respect to this software, its quality, accuracy, merchantability, or\\nfitness for a particular purpose.  This software is provided \\\"AS IS\\\", and you,\\nits user, assume the entire risk as to its quality and accuracy.\\n\\nThis software is copyright (C) 1991-2020, Thomas G. Lane, Guido Vollbeding.\\nAll Rights Reserved except as specified below.\\n\\nPermission is hereby granted to use, copy, modify, and distribute this\\nsoftware (or portions thereof) for any purpose, without fee, subject to these\\nconditions:\\n(1) I" +
  "f any part of the source code for this software is distributed, then this\\nREADME file must be included, with this copyright and no-warranty notice\\nunaltered; and any additions, deletions, or changes to the original files\\nmust be clearly indicated in accompanying documentation.\\n(2) If only executable code is distributed, then the accompanying\\ndocumentation must state that \\\"this software is based in part on the work of\\nthe Independent JPEG Group\\\".\\n(3) Permission for use of this software is granted only if the user accepts\\nfull responsibility for any undesirable consequences; the authors accept\\nNO LIABILITY for damages of any kind.\\n\\nThese conditions apply to any software derived from or based on the IJG code,\\nnot just to the unmodified library.  If you use our work, you ought to\\nacknowledge us.\\n\\nPermission is NOT granted for the use of any IJG author's name or company name\\nin advertising or publicity relating to this software or products derived from\\nit.  This software may be referred to only as \\\"the Independent JPEG Group's\\nsoftware\\\".\\n\\nWe specifically permit and encourage the use of this software as the basis of\\ncommercial products, provided that all warranty or liability claims are\\nassumed by the product vendor.\\n\",\"MPL-2.0\":\"Mozilla Public License Version 2.0\\n==================================\\n\\n1. Definitions\\n--------------\\n\\n1.1. \\\"Contributor\\\"\\nmeans each individual or legal entity that creates, contributes to\\nthe creation of, or owns Covere" +
  "d Software.\\n\\n1.2. \\\"Contributor Version\\\"\\nmeans the combination of the Contributions of others (if any) used\\nby a Contributor and that particular Contributor's Contribution.\\n\\n1.3. \\\"Contribution\\\"\\nmeans Covered Software of a particular Contributor.\\n\\n1.4. \\\"Covered Software\\\"\\nmeans Source Code Form to which the initial Contributor has attached\\nthe notice in Exhibit A, the Executable Form of such Source Code\\nForm, and Modifications of such Source Code Form, in each case\\nincluding portions thereof.\\n\\n1.5. \\\"Incompatible With Secondary Licenses\\\"\\nmeans\\n\\n(a) that the initial Contributor has attached the notice described\\nin Exhibit B to the Covered Software; or\\n\\n(b) that the Covered Software was made available under the terms of\\nversion 1.1 or earlier of the License, but not also under the\\nterms of a Secondary License.\\n\\n1.6. \\\"Executable Form\\\"\\nmeans any form of the work other than Source Code Form.\\n\\n1.7. \\\"Larger Work\\\"\\nmeans a work that combines Covered Software with other material, in\\na separate file or files, that is not Covered Software.\\n\\n1.8. \\\"License\\\"\\nmeans this document.\\n\\n1.9. \\\"Licensable\\\"\\nmeans having the right to grant, to the maximum extent possible,\\nwhether at the time of the initial grant or subsequently, any and\\nall of the rights conveyed by this License.\\n\\n1.10. \\\"Modifications\\\"\\nmeans any of the following:\\n\\n(a) any file in Source Code Form that results from an addition to,\\ndeletion from, or modification of the contents o" +
  "f Covered\\nSoftware; or\\n\\n(b) any new file in Source Code Form that contains any Covered\\nSoftware.\\n\\n1.11. \\\"Patent Claims\\\" of a Contributor\\nmeans any patent claim(s), including without limitation, method,\\nprocess, and apparatus claims, in any patent Licensable by such\\nContributor that would be infringed, but for the grant of the\\nLicense, by the making, using, selling, offering for sale, having\\nmade, import, or transfer of either its Contributions or its\\nContributor Version.\\n\\n1.12. \\\"Secondary License\\\"\\nmeans either the GNU General Public License, Version 2.0, the GNU\\nLesser General Public License, Version 2.1, the GNU Affero General\\nPublic License, Version 3.0, or any later versions of those\\nlicenses.\\n\\n1.13. \\\"Source Code Form\\\"\\nmeans the form of the work preferred for making modifications.\\n\\n1.14. \\\"You\\\" (or \\\"Your\\\")\\nmeans an individual or a legal entity exercising rights under this\\nLicense. For legal entities, \\\"You\\\" includes any entity that\\ncontrols, is controlled by, or is under common control with You. For\\npurposes of this definition, \\\"control\\\" means (a) the power, direct\\nor indirect, to cause the direction or management of such entity,\\nwhether by contract or otherwise, or (b) ownership of more than\\nfifty percent (50%) of the outstanding shares or beneficial\\nownership of such entity.\\n\\n2. License Grants and Conditions\\n--------------------------------\\n\\n2.1. Grants\\n\\nEach Contributor hereby grants You a world-wide, royalty-free,\\nnon-" +
  "exclusive license:\\n\\n(a) under intellectual property rights (other than patent or trademark)\\nLicensable by such Contributor to use, reproduce, make available,\\nmodify, display, perform, distribute, and otherwise exploit its\\nContributions, either on an unmodified basis, with Modifications, or\\nas part of a Larger Work; and\\n\\n(b) under Patent Claims of such Contributor to make, use, sell, offer\\nfor sale, have made, import, and otherwise transfer either its\\nContributions or its Contributor Version.\\n\\n2.2. Effective Date\\n\\nThe licenses granted in Section 2.1 with respect to any Contribution\\nbecome effective for each Contribution on the date the Contributor first\\ndistributes such Contribution.\\n\\n2.3. Limitations on Grant Scope\\n\\nThe licenses granted in this Section 2 are the only rights granted under\\nthis License. No additional rights or licenses will be implied from the\\ndistribution or licensing of Covered Software under this License.\\nNotwithstanding Section 2.1(b) above, no patent license is granted by a\\nContributor:\\n\\n(a) for any code that a Contributor has removed from Covered Software;\\nor\\n\\n(b) for infringements caused by: (i) Your and any other third party's\\nmodifications of Covered Software, or (ii) the combination of its\\nContributions with other software (except as part of its Contributor\\nVersion); or\\n\\n(c) under Patent Claims infringed by Covered Software in the absence of\\nits Contributions.\\n\\nThis License does not grant any rights in the trademar" +
  "ks, service marks,\\nor logos of any Contributor (except as may be necessary to comply with\\nthe notice requirements in Section 3.4).\\n\\n2.4. Subsequent Licenses\\n\\nNo Contributor makes additional grants as a result of Your choice to\\ndistribute the Covered Software under a subsequent version of this\\nLicense (see Section 10.2) or under the terms of a Secondary License (if\\npermitted under the terms of Section 3.3).\\n\\n2.5. Representation\\n\\nEach Contributor represents that the Contributor believes its\\nContributions are its original creation(s) or it has sufficient rights\\nto grant the rights to its Contributions conveyed by this License.\\n\\n2.6. Fair Use\\n\\nThis License is not intended to limit any rights You have under\\napplicable copyright doctrines of fair use, fair dealing, or other\\nequivalents.\\n\\n2.7. Conditions\\n\\nSections 3.1, 3.2, 3.3, and 3.4 are conditions of the licenses granted\\nin Section 2.1.\\n\\n3. Responsibilities\\n-------------------\\n\\n3.1. Distribution of Source Form\\n\\nAll distribution of Covered Software in Source Code Form, including any\\nModifications that You create or to which You contribute, must be under\\nthe terms of this License. You must inform recipients that the Source\\nCode Form of the Covered Software is governed by the terms of this\\nLicense, and how they can obtain a copy of this License. You may not\\nattempt to alter or restrict the recipients' rights in the Source Code\\nForm.\\n\\n3.2. Distribution of Executable Form\\n\\nIf You distribute " +
  "Covered Software in Executable Form then:\\n\\n(a) such Covered Software must also be made available in Source Code\\nForm, as described in Section 3.1, and You must inform recipients of\\nthe Executable Form how they can obtain a copy of such Source Code\\nForm by reasonable means in a timely manner, at a charge no more\\nthan the cost of distribution to the recipient; and\\n\\n(b) You may distribute such Executable Form under the terms of this\\nLicense, or sublicense it under different terms, provided that the\\nlicense for the Executable Form does not attempt to limit or alter\\nthe recipients' rights in the Source Code Form under this License.\\n\\n3.3. Distribution of a Larger Work\\n\\nYou may create and distribute a Larger Work under terms of Your choice,\\nprovided that You also comply with the requirements of this License for\\nthe Covered Software. If the Larger Work is a combination of Covered\\nSoftware with a work governed by one or more Secondary Licenses, and the\\nCovered Software is not Incompatible With Secondary Licenses, this\\nLicense permits You to additionally distribute such Covered Software\\nunder the terms of such Secondary License(s), so that the recipient of\\nthe Larger Work may, at their option, further distribute the Covered\\nSoftware under the terms of either this License or such Secondary\\nLicense(s).\\n\\n3.4. Notices\\n\\nYou may not remove or alter the substance of any license notices\\n(including copyright notices, patent notices, disclaimers of warranty,\\nor limi" +
  "tations of liability) contained within the Source Code Form of\\nthe Covered Software, except that You may alter any license notices to\\nthe extent required to remedy known factual inaccuracies.\\n\\n3.5. Application of Additional Terms\\n\\nYou may choose to offer, and to charge a fee for, warranty, support,\\nindemnity or liability obligations to one or more recipients of Covered\\nSoftware. However, You may do so only on Your own behalf, and not on\\nbehalf of any Contributor. You must make it absolutely clear that any\\nsuch warranty, support, indemnity, or liability obligation is offered by\\nYou alone, and You hereby agree to indemnify every Contributor for any\\nliability incurred by such Contributor as a result of warranty, support,\\nindemnity or liability terms You offer. You may include additional\\ndisclaimers of warranty and limitations of liability specific to any\\njurisdiction.\\n\\n4. Inability to Comply Due to Statute or Regulation\\n---------------------------------------------------\\n\\nIf it is impossible for You to comply with any of the terms of this\\nLicense with respect to some or all of the Covered Software due to\\nstatute, judicial order, or regulation then You must: (a) comply with\\nthe terms of this License to the maximum extent possible; and (b)\\ndescribe the limitations and the code they affect. Such description must\\nbe placed in a text file included with all distributions of the Covered\\nSoftware under this License. Except to the extent prohibited by statute\\no" +
  "r regulation, such description must be sufficiently detailed for a\\nrecipient of ordinary skill to be able to understand it.\\n\\n5. Termination\\n--------------\\n\\n5.1. The rights granted under this License will terminate automatically\\nif You fail to comply with any of its terms. However, if You become\\ncompliant, then the rights granted under this License from a particular\\nContributor are reinstated (a) provisionally, unless and until such\\nContributor explicitly and finally terminates Your grants, and (b) on an\\nongoing basis, if such Contributor fails to notify You of the\\nnon-compliance by some reasonable means prior to 60 days after You have\\ncome back into compliance. Moreover, Your grants from a particular\\nContributor are reinstated on an ongoing basis if such Contributor\\nnotifies You of the non-compliance by some reasonable means, this is the\\nfirst time You have received notice of non-compliance with this License\\nfrom such Contributor, and You become compliant prior to 30 days after\\nYour receipt of the notice.\\n\\n5.2. If You initiate litigation against any entity by asserting a patent\\ninfringement claim (excluding declaratory judgment actions,\\ncounter-claims, and cross-claims) alleging that a Contributor Version\\ndirectly or indirectly infringes any patent, then the rights granted to\\nYou by any and all Contributors for the Covered Software under Section\\n2.1 of this License shall terminate.\\n\\n5.3. In the event of termination under Sections 5.1 or 5.2 above, a" +
  "ll\\nend user license agreements (excluding distributors and resellers) which\\nhave been validly granted by You or Your distributors under this License\\nprior to termination shall survive termination.\\n\\n************************************************************************\\n*                                                                      *\\n*  6. Disclaimer of Warranty                                           *\\n*  -------------------------                                           *\\n*                                                                      *\\n*  Covered Software is provided under this License on an \\\"as is\\\"       *\\n*  basis, without warranty of any kind, either expressed, implied, or  *\\n*  statutory, including, without limitation, warranties that the       *\\n*  Covered Software is free of defects, merchantable, fit for a        *\\n*  particular purpose or non-infringing. The entire risk as to the     *\\n*  quality and performance of the Covered Software is with You.        *\\n*  Should any Covered Software prove defective in any respect, You     *\\n*  (not any Contributor) assume the cost of any necessary servicing,   *\\n*  repair, or correction. This disclaimer of warranty constitutes an   *\\n*  essential part of this License. No use of any Covered Software is   *\\n*  authorized under this License except under this disclaimer.         *\\n*                                                                      *\\n*************************************" +
  "***********************************\\n\\n************************************************************************\\n*                                                                      *\\n*  7. Limitation of Liability                                          *\\n*  --------------------------                                          *\\n*                                                                      *\\n*  Under no circumstances and under no legal theory, whether tort      *\\n*  (including negligence), contract, or otherwise, shall any           *\\n*  Contributor, or anyone who distributes Covered Software as          *\\n*  permitted above, be liable to You for any direct, indirect,         *\\n*  special, incidental, or consequential damages of any character      *\\n*  including, without limitation, damages for lost profits, loss of    *\\n*  goodwill, work stoppage, computer failure or malfunction, or any    *\\n*  and all other commercial damages or losses, even if such party      *\\n*  shall have been informed of the possibility of such damages. This   *\\n*  limitation of liability shall not apply to liability for death or   *\\n*  personal injury resulting from such party's negligence to the       *\\n*  extent applicable law prohibits such limitation. Some               *\\n*  jurisdictions do not allow the exclusion or limitation of           *\\n*  incidental or consequential damages, so this exclusion and          *\\n*  limitation may not apply to You.                    " +
  "                *\\n*                                                                      *\\n************************************************************************\\n\\n8. Litigation\\n-------------\\n\\nAny litigation relating to this License may be brought only in the\\ncourts of a jurisdiction where the defendant maintains its principal\\nplace of business and such litigation shall be governed by laws of that\\njurisdiction, without reference to its conflict-of-law provisions.\\nNothing in this Section shall prevent a party's ability to bring\\ncross-claims or counter-claims.\\n\\n9. Miscellaneous\\n----------------\\n\\nThis License represents the complete agreement concerning the subject\\nmatter hereof. If any provision of this License is held to be\\nunenforceable, such provision shall be reformed only to the extent\\nnecessary to make it enforceable. Any law or regulation which provides\\nthat the language of a contract shall be construed against the drafter\\nshall not be used to construe this License against a Contributor.\\n\\n10. Versions of the License\\n---------------------------\\n\\n10.1. New Versions\\n\\nMozilla Foundation is the license steward. Except as provided in Section\\n10.3, no one other than the license steward has the right to modify or\\npublish new versions of this License. Each version will be given a\\ndistinguishing version number.\\n\\n10.2. Effect of New Versions\\n\\nYou may distribute the Covered Software under the terms of the version\\nof the License under which You o" +
  "riginally received the Covered Software,\\nor under the terms of any subsequent version published by the license\\nsteward.\\n\\n10.3. Modified Versions\\n\\nIf you create software not governed by this License, and you want to\\ncreate a new license for such software, you may create and use a\\nmodified version of this License if you rename the license and remove\\nany references to the name of the license steward (except to note that\\nsuch modified license differs from this License).\\n\\n10.4. Distributing Source Code Form that is Incompatible With Secondary\\nLicenses\\n\\nIf You choose to distribute Source Code Form that is Incompatible With\\nSecondary Licenses under the terms of this version of the License, the\\nnotice described in Exhibit B of this License must be attached.\\n\\nExhibit A - Source Code Form License Notice\\n-------------------------------------------\\n\\nThis Source Code Form is subject to the terms of the Mozilla Public\\nLicense, v. 2.0. If a copy of the MPL was not distributed with this\\nfile, You can obtain one at https://mozilla.org/MPL/2.0/.\\n\\nIf it is not possible or desirable to put the notice in a particular\\nfile, then You may include the notice in a location (such as a LICENSE\\nfile in a relevant directory) where a recipient would be likely to look\\nfor such a notice.\\n\\nYou may add additional accurate notices of copyright ownership.\\n\\nExhibit B - \\\"Incompatible With Secondary Licenses\\\" Notice\\n---------------------------------------------------------\\n\\nThi" +
  "s Source Code Form is \\\"Incompatible With Secondary Licenses\\\", as\\ndefined by the Mozilla Public License, v. 2.0.\\n\",\"MIT-0\":\"Permission is hereby granted, free of charge, to any person obtaining\\na copy of this software and associated documentation files (the\\n\\\"Software\\\"), to deal in the Software without restriction, including\\nwithout limitation the rights to use, copy, modify, merge, publish,\\ndistribute, sublicense, and/or sell copies of the Software, and to\\npermit persons to whom the Software is furnished to do so.\\n\\nTHE SOFTWARE IS PROVIDED \\\"AS IS\\\", WITHOUT WARRANTY OF ANY KIND,\\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF\\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.\\nIN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY\\nCLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,\\nTORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE\\nSOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.\\n\",\"OFL-1.1\":\"PREAMBLE\\nThe goals of the Open Font License (OFL) are to stimulate worldwide\\ndevelopment of collaborative font projects, to support the font creation\\nefforts of academic and linguistic communities, and to provide a free and\\nopen framework in which fonts may be shared and improved in partnership\\nwith others.\\n\\nThe OFL allows the licensed fonts to be used, studied, modified and\\nredistributed freely as long as they are not sold by themselves. The\\nfonts, including any derivat" +
  "ive works, can be bundled, embedded,\\nredistributed and/or sold with any software provided that any reserved\\nnames are not used by derivative works. The fonts and derivatives,\\nhowever, cannot be released under any other type of license. The\\nrequirement for fonts to remain under this license does not apply\\nto any document created using the fonts or their derivatives.\\n\\nDEFINITIONS\\n\\\"Font Software\\\" refers to the set of files released by the Copyright\\nHolder(s) under this license and clearly marked as such. This may\\ninclude source files, build scripts and documentation.\\n\\n\\\"Reserved Font Name\\\" refers to any names specified as such after the\\ncopyright statement(s).\\n\\n\\\"Original Version\\\" refers to the collection of Font Software components as\\ndistributed by the Copyright Holder(s).\\n\\n\\\"Modified Version\\\" refers to any derivative made by adding to, deleting,\\nor substituting -- in part or in whole -- any of the components of the\\nOriginal Version, by changing formats or by porting the Font Software to a\\nnew environment.\\n\\n\\\"Author\\\" refers to any designer, engineer, programmer, technical\\nwriter or other person who contributed to the Font Software.\\n\\nPERMISSION & CONDITIONS\\nPermission is hereby granted, free of charge, to any person obtaining\\na copy of the Font Software, to use, study, copy, merge, embed, modify,\\nredistribute, and sell modified and unmodified copies of the Font\\nSoftware, subject to the following conditions:\\n\\n1) Neither the Font Software nor" +
  " any of its individual components,\\nin Original or Modified Versions, may be sold by itself.\\n\\n2) Original or Modified Versions of the Font Software may be bundled,\\nredistributed and/or sold with any software, provided that each copy\\ncontains the above copyright notice and this license. These can be\\nincluded either as stand-alone text files, human-readable headers or\\nin the appropriate machine-readable metadata fields within text or\\nbinary files as long as those fields can be easily viewed by the user.\\n\\n3) No Modified Version of the Font Software may use the Reserved Font\\nName(s) unless explicit written permission is granted by the corresponding\\nCopyright Holder. This restriction only applies to the primary font name as\\npresented to the users.\\n\\n4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font\\nSoftware shall not be used to promote, endorse or advertise any\\nModified Version, except to acknowledge the contribution(s) of the\\nCopyright Holder(s) and the Author(s) or with their explicit written\\npermission.\\n\\n5) The Font Software, modified or unmodified, in part or in whole,\\nmust be distributed entirely under this license, and must not be\\ndistributed under any other license. The requirement for fonts to\\nremain under this license does not apply to any document created\\nusing the Font Software.\\n\\nTERMINATION\\nThis license becomes null and void if any of the above conditions are\\nnot met.\\n\\nDISCLAIMER\\nTHE FONT SOFTWARE IS PROVIDED \\\"AS IS\\\"" +
  ", WITHOUT WARRANTY OF ANY KIND,\\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF\\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT\\nOF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE\\nCOPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,\\nINCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL\\nDAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING\\nFROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE.\\n\",\"Unicode\":\"COPYRIGHT AND PERMISSION NOTICE (ICU 58 and later)\\n\\nCopyright (C) 1991-2020 Unicode, Inc. All rights reserved.\\nDistributed under the Terms of Use in https://www.unicode.org/copyright.html.\\n\\nPermission is hereby granted, free of charge, to any person obtaining\\na copy of the Unicode data files and any associated documentation\\n(the \\\"Data Files\\\") or Unicode software and any associated documentation\\n(the \\\"Software\\\") to deal in the Data Files or Software\\nwithout restriction, including without limitation the rights to use,\\ncopy, modify, merge, publish, distribute, and/or sell copies of\\nthe Data Files or Software, and to permit persons to whom the Data Files\\nor Software are furnished to do so, provided that either\\n(a) this copyright and permission notice appear with all copies\\nof the Data Files or Software, or\\n(b) this copyright and permission notice appear in associated\\nDocumentation.\\n\\nTHE DATA FILES AND SOFTWARE ARE PROVIDED \\\"AS IS\\\", WI" +
  "THOUT WARRANTY OF\\nANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE\\nWARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND\\nNONINFRINGEMENT OF THIRD PARTY RIGHTS.\\nIN NO EVENT SHALL THE COPYRIGHT HOLDER OR HOLDERS INCLUDED IN THIS\\nNOTICE BE LIABLE FOR ANY CLAIM, OR ANY SPECIAL INDIRECT OR CONSEQUENTIAL\\nDAMAGES, OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE,\\nDATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER\\nTORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR\\nPERFORMANCE OF THE DATA FILES OR SOFTWARE.\\n\\nExcept as contained in this notice, the name of a copyright holder\\nshall not be used in advertising or otherwise to promote the sale,\\nuse or other dealings in these Data Files or Software without prior\\nwritten authorization of the copyright holder.\\n\",\"Unlicense\":\"This is free and unencumbered software released into the public domain.\\n\\nAnyone is free to copy, modify, publish, use, compile, sell, or\\ndistribute this software, either in source code form or as a compiled\\nbinary, for any purpose, commercial or non-commercial, and by any\\nmeans.\\n\\nIn jurisdictions that recognize copyright laws, the author or authors\\nof this software dedicate any and all copyright interest in the\\nsoftware to the public domain. We make this dedication for the benefit\\nof the public at large and to the detriment of our heirs and\\nsuccessors. We intend this dedication to be an overt act of\\nrelinquishment in perpetuity of" +
  " all present and future rights to this\\nsoftware under copyright law.\\n\\nTHE SOFTWARE IS PROVIDED \\\"AS IS\\\", WITHOUT WARRANTY OF ANY KIND,\\nEXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF\\nMERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.\\nIN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR\\nOTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,\\nARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR\\nOTHER DEALINGS IN THE SOFTWARE.\\n\\nFor more information, please refer to <https://unlicense.org/>\\n\",\"WOL\":\"The Wide Open License (WOL)\\n\\nPermission to use, copy, modify, distribute and sell this software and its\\ndocumentation for any purpose is hereby granted without fee, provided that\\nthe above copyright notice and this license appear in all source copies.\\nTHIS SOFTWARE IS PROVIDED \\\"AS IS\\\" WITHOUT EXPRESS OR IMPLIED WARRANTY OF\\nANY KIND. See https://dspguru.com/wide-open-license/ for more information.\\n\",\"X11\":\"Permission to use, copy, modify, distribute, and sell this\\nsoftware and its documentation for any purpose is hereby granted\\nwithout fee, provided that\\\\n the above copyright notice appear in\\nall copies and that both that copyright notice and this permission\\nnotice appear in supporting documentation, and that the name of\\nthe copyright holders not be used in advertising or publicity\\npertaining to distribution of the software without specific,\\nwritten prior permission.  The co" +
  "pyright holders make no\\nrepresentations about the suitability of this software for any\\npurpose.  It is provided \\\"as is\\\" without express or implied\\nwarranty.\\n\\nTHE COPYRIGHT HOLDERS DISCLAIM ALL WARRANTIES WITH REGARD TO THIS\\nSOFTWARE, INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND\\nFITNESS, IN NO EVENT SHALL THE COPYRIGHT HOLDERS BE LIABLE FOR ANY\\nSPECIAL, INDIRECT OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES\\nWHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN\\nAN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION,\\nARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF\\nTHIS SOFTWARE.\\n\",\"Zlib\":\"This software is provided 'as-is', without any express or implied\\nwarranty.  In no event will the authors be held liable for any damages\\narising from the use of this software.\\n\\nPermission is granted to anyone to use this software for any purpose,\\nincluding commercial applications, and to alter it and redistribute it\\nfreely, subject to the following restrictions:\\n\\n1. The origin of this software must not be misrepresented; you must not\\nclaim that you wrote the original software. If you use this software\\nin a product, an acknowledgment in the product documentation would be\\nappreciated but is not required.\\n2. Altered source versions must be plainly marked as such, and must not be\\nmisrepresented as being the original software.\\n3. This notice may not be removed or altered from any source distribution.\\n\"}";
const ENGINE_METADATA_LICENSE_TEXT = "Copyright (c) 2014-present Godot Engine contributors (see AUTHORS.md).\nCopyright (c) 2007-2014 Juan Linietsky, Ariel Manzur.\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the \"Software\"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n";
const NODE_METHOD_LIST_JSON = "[{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"delta\",\"type\":3,\"usage\":6}],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_process\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"delta\",\"type\":3,\"usage\":6}],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_physics_process\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_enter_tree\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_exit_tree\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_ready\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":12,\"id\":0,\"name\":\"_get_configuration_warnings\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":34,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":12,\"id\":0,\"name\":\"_get_accessibility_configuration_warnings\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":34,\"usage\":6}},{\"args\":[{\"class_name\":\"InputEvent\",\"hint\":17,\"hint_string\":\"InputEvent\",\"name\":\"event\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"arg" +
  "s\":[{\"class_name\":\"InputEvent\",\"hint\":17,\"hint_string\":\"InputEvent\",\"name\":\"event\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_shortcut_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"InputEvent\",\"hint\":17,\"hint_string\":\"InputEvent\",\"name\":\"event\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_unhandled_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"InputEvent\",\"hint\":17,\"hint_string\":\"InputEvent\",\"name\":\"event\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":8,\"id\":0,\"name\":\"_unhandled_key_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":12,\"id\":0,\"name\":\"_get_focused_accessibility_element\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":23,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":33,\"id\":4434,\"name\":\"print_orphan_nodes\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":33,\"id\":4435,\"name\":\"get_orphan_node_ids\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"int\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"sibling\",\"type\":24,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"force_readable_name\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":1,\"id\":4436,\"name\":" +
  "\"add_sibling\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"name\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4437,\"name\":\"set_name\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4438,\"name\":\"get_name\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":21,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"type\":24,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"force_readable_name\",\"type\":1,\"usage\":6},{\"class_name\":\"Node.InternalMode\",\"hint\":0,\"hint_string\":\"\",\"name\":\"internal\",\"type\":2,\"usage\":65542}],\"default_args\":[false,0],\"flags\":1,\"id\":4439,\"name\":\"add_child\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4440,\"name\":\"remove_child\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"new_parent\",\"type\":24,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"keep_global_transform\",\"type\":1,\"usage\":6}],\"default_args\":[true],\"flags\":1,\"id\":4441,\"name\":\"reparent\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\"" +
  ":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"include_internal\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":5,\"id\":4442,\"name\":\"get_child_count\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"include_internal\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":5,\"id\":4443,\"name\":\"get_children\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"Node\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"idx\",\"type\":2,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"include_internal\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":5,\"id\":4444,\"name\":\"get_child\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"path\",\"type\":22,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4445,\"name\":\"has_node\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"path\",\"type\":22,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4446,\"name\":\"get_node\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"path\",\"type\":22,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4447,\"name\":\"get_node_or_null\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\"" +
  ":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4448,\"name\":\"get_parent\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"pattern\",\"type\":4,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"recursive\",\"type\":1,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"owned\",\"type\":1,\"usage\":6}],\"default_args\":[true,true],\"flags\":5,\"id\":4449,\"name\":\"find_child\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"pattern\",\"type\":4,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"type\",\"type\":4,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"recursive\",\"type\":1,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"owned\",\"type\":1,\"usage\":6}],\"default_args\":[\"\",true,true],\"flags\":5,\"id\":4450,\"name\":\"find_children\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"Node\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"pattern\",\"type\":4,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4451,\"name\":\"find_parent\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"path\",\"type\":22,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4452,\"name\":\"has_node_and_resource\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"" +
  "\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"path\",\"type\":22,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4453,\"name\":\"get_node_and_resource\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4454,\"name\":\"is_inside_tree\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4455,\"name\":\"is_part_of_edited_scene\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4456,\"name\":\"is_ancestor_of\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4457,\"name\":\"is_greater_than\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4458,\"name\":\"get_path\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":22,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"type\":24,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"use_unique_path\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":5,\"id\":4459,\"name\":\"get_path_to\",\"return\":{\"class_name\":\"\",\"hint\":0," +
  "\"hint_string\":\"\",\"name\":\"\",\"type\":22,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"group\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"persistent\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":1,\"id\":4460,\"name\":\"add_to_group\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"group\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4461,\"name\":\"remove_from_group\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"group\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4462,\"name\":\"is_in_group\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"child_node\",\"type\":24,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"to_index\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4463,\"name\":\"move_child\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4464,\"name\":\"get_groups\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"StringName\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"owner\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4465,\"name\":\"set_owner\",\"return\":{\"class_name\":\"\",\"hi" +
  "nt\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4466,\"name\":\"get_owner\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"include_internal\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":5,\"id\":4467,\"name\":\"get_index\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4468,\"name\":\"print_tree\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4469,\"name\":\"print_tree_pretty\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4470,\"name\":\"get_tree_string\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4471,\"name\":\"get_tree_string_pretty\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"scene_file_path\",\"type\":4,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4472,\"name\":\"set_scene_file_path\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4473,\"name\":\"get_scene_file_path\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"arg" +
  "s\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"what\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4474,\"name\":\"propagate_notification\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"args\",\"type\":28,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"parent_first\",\"type\":1,\"usage\":6}],\"default_args\":[[],false],\"flags\":1,\"id\":4475,\"name\":\"propagate_call\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4476,\"name\":\"set_physics_process\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4477,\"name\":\"get_physics_process_delta_time\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":3,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4478,\"name\":\"is_physics_processing\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4479,\"name\":\"get_process_delta_time\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":3,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\"" +
  ":4480,\"name\":\"set_process\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"priority\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4481,\"name\":\"set_process_priority\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4482,\"name\":\"get_process_priority\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"priority\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4483,\"name\":\"set_physics_process_priority\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4484,\"name\":\"get_physics_process_priority\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4485,\"name\":\"is_processing\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4486,\"name\":\"set_process_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4487,\"name\":\"is_processing_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"cl" +
  "ass_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4488,\"name\":\"set_process_shortcut_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4489,\"name\":\"is_processing_shortcut_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4490,\"name\":\"set_process_unhandled_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4491,\"name\":\"is_processing_unhandled_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4492,\"name\":\"set_process_unhandled_key_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4493,\"name\":\"is_processing_unhandled_key_input\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"Node.ProcessMode\",\"hint\":0,\"hint_string\":\"\",\"name\":\"mode\",\"type\":2,\"usage\":65542}],\"default_args\":[],\"flags\":1,\"id\":4494,\"name\":\"set_process_mode\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}}" +
  ",{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4495,\"name\":\"get_process_mode\",\"return\":{\"class_name\":\"Node.ProcessMode\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4496,\"name\":\"can_process\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"Node.ProcessThreadGroup\",\"hint\":0,\"hint_string\":\"\",\"name\":\"mode\",\"type\":2,\"usage\":65542}],\"default_args\":[],\"flags\":1,\"id\":4497,\"name\":\"set_process_thread_group\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4498,\"name\":\"get_process_thread_group\",\"return\":{\"class_name\":\"Node.ProcessThreadGroup\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[{\"class_name\":\"Node.ProcessThreadMessages\",\"hint\":0,\"hint_string\":\"\",\"name\":\"flags\",\"type\":2,\"usage\":518}],\"default_args\":[],\"flags\":1,\"id\":4499,\"name\":\"set_process_thread_messages\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4500,\"name\":\"get_process_thread_messages\",\"return\":{\"class_name\":\"Node.ProcessThreadMessages\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":518}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"order\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4501,\"name\":\"set_process_thread_group_order\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":" +
  "0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4502,\"name\":\"get_process_thread_group_order\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4503,\"name\":\"queue_accessibility_update\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4504,\"name\":\"get_accessibility_element\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":23,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"fold\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4505,\"name\":\"set_display_folded\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4506,\"name\":\"is_displayed_folded\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4507,\"name\":\"set_process_internal\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4508,\"name\":\"is_processing_internal\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4509,\"name\":\"set_physics_process_internal\",\"return\":{\"c" +
  "lass_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4510,\"name\":\"is_physics_processing_internal\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"Node.PhysicsInterpolationMode\",\"hint\":0,\"hint_string\":\"\",\"name\":\"mode\",\"type\":2,\"usage\":65542}],\"default_args\":[],\"flags\":1,\"id\":4511,\"name\":\"set_physics_interpolation_mode\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4512,\"name\":\"get_physics_interpolation_mode\",\"return\":{\"class_name\":\"Node.PhysicsInterpolationMode\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4513,\"name\":\"is_physics_interpolated\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4514,\"name\":\"is_physics_interpolated_and_enabled\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4515,\"name\":\"reset_physics_interpolation\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"Node.AutoTranslateMode\",\"hint\":0,\"hint_string\":\"\",\"name\":\"mode\",\"type\":2,\"usage\":65542}],\"default_args\":[],\"flags\":1,\"id\":4516,\"name\":\"set_auto_translate_mode\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usag" +
  "e\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4517,\"name\":\"get_auto_translate_mode\",\"return\":{\"class_name\":\"Node.AutoTranslateMode\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4518,\"name\":\"can_auto_translate\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4519,\"name\":\"set_translation_domain_inherited\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4520,\"name\":\"get_window\",\"return\":{\"class_name\":\"Window\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4521,\"name\":\"get_last_exclusive_window\",\"return\":{\"class_name\":\"Window\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4522,\"name\":\"get_tree\",\"return\":{\"class_name\":\"SceneTree\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4523,\"name\":\"create_tween\",\"return\":{\"class_name\":\"Tween\",\"hint\":17,\"hint_string\":\"Tween\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"flags\",\"type\":2,\"usage\":6}],\"default_args\":[15],\"flags\":5,\"id\":4524,\"name\":\"duplicate\",\"return\":{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"typ" +
  "e\":24,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"keep_groups\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":1,\"id\":4525,\"name\":\"replace_by\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"load_placeholder\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4526,\"name\":\"set_scene_instance_load_placeholder\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4527,\"name\":\"get_scene_instance_load_placeholder\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"type\":24,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"is_editable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4528,\"name\":\"set_editable_instance\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"Node\",\"hint\":0,\"hint_string\":\"\",\"name\":\"node\",\"type\":24,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":4529,\"name\":\"is_editable_instance\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4530,\"name\":\"get_viewport\",\"return\":{\"class_name\":\"Viewport\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4531,\"name\":\"queue_free\",\"return" +
  "\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4532,\"name\":\"request_ready\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4533,\"name\":\"is_node_ready\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"id\",\"type\":2,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"recursive\",\"type\":1,\"usage\":6}],\"default_args\":[true],\"flags\":1,\"id\":4534,\"name\":\"set_multiplayer_authority\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4535,\"name\":\"get_multiplayer_authority\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4536,\"name\":\"is_multiplayer_authority\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4537,\"name\":\"get_multiplayer\",\"return\":{\"class_name\":\"MultiplayerAPI\",\"hint\":17,\"hint_string\":\"MultiplayerAPI\",\"name\":\"\",\"type\":24,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"config\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":1,\"id\":4538,\"name\":\"rpc_config\",\"return\":{\"class_name\":\"\",\"hint\":0," +
  "\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4539,\"name\":\"get_node_rpc_config\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"editor_description\",\"type\":4,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4540,\"name\":\"set_editor_description\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4541,\"name\":\"get_editor_description\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4542,\"name\":\"set_unique_name_in_owner\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":4543,\"name\":\"is_unique_name_in_owner\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"message\",\"type\":4,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"context\",\"type\":21,\"usage\":6}],\"default_args\":[\"\"],\"flags\":5,\"id\":4544,\"name\":\"atr\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"message\",\"type\":4,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"plural_messa" +
  "ge\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"n\",\"type\":2,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"context\",\"type\":21,\"usage\":6}],\"default_args\":[\"\"],\"flags\":5,\"id\":4545,\"name\":\"atr_n\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":4,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"pinned\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4546,\"name\":\"_set_property_pinned\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":17,\"id\":4547,\"name\":\"rpc\",\"return\":{\"class_name\":\"Error\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"peer_id\",\"type\":2,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":17,\"id\":4548,\"name\":\"rpc_id\",\"return\":{\"class_name\":\"Error\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":4549,\"name\":\"update_configuration_warnings\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":17,\"id\":4550,\"name\":\"c" +
  "all_deferred_thread_group\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"value\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":1,\"id\":4551,\"name\":\"set_deferred_thread_group\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"what\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4552,\"name\":\"notify_deferred_thread_group\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":17,\"id\":4553,\"name\":\"call_thread_safe\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"value\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":1,\"id\":4554,\"name\":\"set_thread_safe\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"what\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":4555,\"name\":\"notify_thread_safe\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":" +
  "[],\"default_args\":[],\"flags\":1,\"id\":0,\"name\":\"free\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_init\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_to_string\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"what\",\"type\":2,\"usage\":6}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_notification\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"value\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_set\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_get\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_get_property_list\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"Dictionary\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":27,\"usage\":6}],\"default_args\":[],\"flags\":73,\"id\":0,\"name" +
  "\":\"_validate_property\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_property_can_revert\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_property_get_revert\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"iter\",\"type\":28,\"usage\":6}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_iter_init\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"iter\",\"type\":28,\"usage\":6}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_iter_next\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"iter\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":73,\"id\":0,\"name\":\"_iter_get\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":0,\"name\":\"get_class\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"class\",\"ty" +
  "pe\":4,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":1,\"name\":\"is_class\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"value\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":1,\"id\":2,\"name\":\"set\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":3,\"name\":\"get\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property_path\",\"type\":22,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"value\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":1,\"id\":4,\"name\":\"set_indexed\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property_path\",\"type\":22,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":5,\"name\":\"get_indexed\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":6,\"name\":\"get_property_list\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"Dictionary\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":7,\"name\":\"get_method_list\",\"return\":{\"cl" +
  "ass_name\":\"\",\"hint\":31,\"hint_string\":\"Dictionary\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":8,\"name\":\"property_can_revert\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":9,\"name\":\"property_get_revert\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"what\",\"type\":2,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"reversed\",\"type\":1,\"usage\":6}],\"default_args\":[false],\"flags\":1,\"id\":10,\"name\":\"notification\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":11,\"name\":\"to_string\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":12,\"name\":\"get_instance_id\",\"return\":{\"class_name\":\"\",\"hint\":29,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"script\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":1,\"id\":13,\"name\":\"set_script\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":14,\"name\":\"get_script\",\"return\":{\"class" +
  "_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"name\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"value\",\"type\":0,\"usage\":131078}],\"default_args\":[],\"flags\":1,\"id\":15,\"name\":\"set_meta\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"name\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":16,\"name\":\"remove_meta\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"name\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"default\",\"type\":0,\"usage\":131078}],\"default_args\":[null],\"flags\":5,\"id\":17,\"name\":\"get_meta\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"name\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":18,\"name\":\"has_meta\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":19,\"name\":\"get_meta_list\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"StringName\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":4,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"arguments\",\"type\":28,\"usage\":6}],\"default_ar" +
  "gs\":[[]],\"flags\":1,\"id\":20,\"name\":\"add_user_signal\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":21,\"name\":\"has_user_signal\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":22,\"name\":\"remove_user_signal\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":17,\"id\":23,\"name\":\"emit_signal\",\"return\":{\"class_name\":\"Error\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":17,\"id\":24,\"name\":\"call\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":17,\"id\":25,\"name\":\"call_deferred\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"property\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"value\",\"type\":0,\"usage\":131078}],\"default_arg" +
  "s\":[],\"flags\":1,\"id\":26,\"name\":\"set_deferred\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"arg_array\",\"type\":28,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":27,\"name\":\"callv\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":131078}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":28,\"name\":\"has_method\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"method\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":29,\"name\":\"get_method_argument_count\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":30,\"name\":\"has_signal\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":31,\"name\":\"get_signal_list\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"Dictionary\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":32,\"name\":\"get_signal_connection_list\",\"return\":{\"class_name\":\"\",\"h" +
  "int\":31,\"hint_string\":\"Dictionary\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":33,\"name\":\"get_incoming_connections\",\"return\":{\"class_name\":\"\",\"hint\":31,\"hint_string\":\"Dictionary\",\"name\":\"\",\"type\":28,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"callable\",\"type\":25,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"flags\",\"type\":2,\"usage\":6}],\"default_args\":[0],\"flags\":1,\"id\":34,\"name\":\"connect\",\"return\":{\"class_name\":\"Error\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":2,\"usage\":65542}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"callable\",\"type\":25,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":35,\"name\":\"disconnect\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"callable\",\"type\":25,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":36,\"name\":\"is_connected\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"signal\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":5,\"id\":37,\"name\":\"has_connections\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"a" +
  "rgs\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":38,\"name\":\"set_block_signals\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":39,\"name\":\"is_blocking_signals\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":40,\"name\":\"notify_property_list_changed\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"enable\",\"type\":1,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":41,\"name\":\"set_message_translation\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":42,\"name\":\"can_translate_messages\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"message\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"context\",\"type\":21,\"usage\":6}],\"default_args\":[\"\"],\"flags\":5,\"id\":43,\"name\":\"tr\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"message\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"plural_message\",\"type\":21,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"n\",\"" +
  "type\":2,\"usage\":6},{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"context\",\"type\":21,\"usage\":6}],\"default_args\":[\"\"],\"flags\":5,\"id\":44,\"name\":\"tr_n\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":4,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":45,\"name\":\"get_translation_domain\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":21,\"usage\":6}},{\"args\":[{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"domain\",\"type\":21,\"usage\":6}],\"default_args\":[],\"flags\":1,\"id\":46,\"name\":\"set_translation_domain\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":5,\"id\":47,\"name\":\"is_queued_for_deletion\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":1,\"usage\":6}},{\"args\":[],\"default_args\":[],\"flags\":1,\"id\":48,\"name\":\"cancel_free\",\"return\":{\"class_name\":\"\",\"hint\":0,\"hint_string\":\"\",\"name\":\"\",\"type\":0,\"usage\":6}}]";
function emitMetadataStringLiteral(value: string): string {
  const points = Array.from(value);
  const chunks: string[] = [];
  for (let index = 0; index < points.length; index += 1000) {
    chunks.push(JSON.stringify(points.slice(index, index + 1000).join("")));
  }
  return chunks.join(" +\n    ");
}
export function emitTypeScript(program: IrProgram, sourcePath = "res://main.gd"): string {
  setCurrentFunctionContext("_initialize");
  const enums = program.enums.flatMap((declaration) => emitEnum(declaration));
  let classes: string[] = [];
  let functions: string[] = [];
  const sets: ImportSets = {
    runtimeValues: new Set<string>(),
    runtimeTypes: new Set<string>(["Host"]),
    containerValues: new Set<string>(),
    containerTypes: new Set<string>(),
    nodePathHelpers: false,
    nodePathHashHelper: false,
    invalidCastHelper: false,
    stringFormatHelpers: false,
    variantAsIntHelper: false,
    variantAsFloatHelper: false,
    variantAsStringHelper: false,
    variantAsBoolHelper: false,
    variantAsMathKinds: new Set<string>(),
    variantAsPackedKinds: new Set<string>(),
    dictMathKeyEncodeKinds: new Set<string>(),
    dictMathKeyDecodeKinds: new Set<string>(),
    mathKeyDictPrintSpecs: new Set<string>(),
    objectKeyDictPrintSpecs: new Set<string>(),
    typedValueDictPrintSpecs: new Set<string>(),
    typedArrayPrintSpecs: new Set<string>(),
    callableFormatHelper: false,
    signalFormatHelper: false,
    callableResultHelper: false,
    variantFormatHelpers: false,
    variantArrayHelperKinds: new Set<string>(),
    boxDictKeyHelper: false,
    untypedDictKeyHelpers: false,
    untypedDictBoxKeyHelper: false,
    variantMemberReadHelper: false,
    variantMemberWriteHelper: false,
    variantMemberCallHelper: false,
    variantIndexReadHelper: false,
    variantIndexWriteHelper: false,
    callableHashHelper: false,
    variantLenHelper: false,
    floatKeyDictPrintSpecs: new Set<string>(),
    packedDictKeyHelper: false,
    dictGetVariantHelper: false,
    padDecimalsHelper: false,
    printRichHelper: false,
    pushDiagnosticHelper: false,
    errorStringHelper: false,
    randFromSeedHelper: false,
    stringToIntHelper: false,
    stringToFloatHelper: false,
    variantIsTypedArrayHelper: false,
    variantIsTypedDictHelper: false,
    variantAsArrayHelper: false,
    variantAsDictionaryHelper: false,
    variantTypeCodeHelper: false,
    typedScriptHelper: false,
    godotObjectFormatHelper: false,
    godotObjectIdHelper: false,
    scriptSelfHelper: false,
    variantDeepEqualsHelper: false,
    dictDeepCopyHelper: false,
    variantAsStringNameHelper: false,
    variantAsNodePathHelper: false,
    variantEqualsValueHelper: false,
    variantOrderHelper: false,
    variantTruthHelpers: false,
    variantInHelpers: false,
    compressionHelpers: false,
    variantArithOps: new Set<string>(),
    variantMatchArrayHelpers: false,
    variantMatchDictHelpers: false,
    variantMatchEqualsHelper: false,
    variantIterHelpers: false,
    typeStringHelper: false,
    typeConvertHelper: false,
    weakRefHelper: false,
    isInstanceValidHelper: false,
    instanceFromIdHelper: false,
    isInstanceIdValidHelper: false,
    ridAllocateHelper: false,
    ridFromInt64Helper: false,
    deferredCallHelper: false,
    timeStringHelpers: false,
    base64EncodeHelper: false,
    base64DecodeHelper: false,
    jsonClassHelper: false,
    streamPeerBufferHelper: false,
    streamPeerBufferVarHelper: false,
    jsonNativeHelper: false,
    jsonStringifyHelper: false,
    dirAccessHelper: false,
    dirIterationHelper: false,
    dirHandleHelper: false,
    dirChangeHelper: false,
    fileAttrHelper: false,
    fileBinaryHelper: false,
    fileStaticBytesHelper: false,
    fileVarHelper: false,
    filePascalHelper: false,
    osStateHelper: false,
    engineStateHelper: false,
    engineMetadataHelper: false,
    osMemoryHelper: false,
    osKeycodeHelper: false,
    projectSettingsHelper: false,
    projectSettingsGlobalizeHelper: false,
    projectSettingsLocalizeHelper: false,
    sceneNodeHelper: false,
    sceneMethodListHelper: false,
    resourceLoaderHelper: false,
    resourceLoaderDependenciesHelper: false,
    resourceLoaderLoadHelper: false,
    resourceLoaderThreadHelper: false,
    resourceLoaderUidHelper: false,
    resourceUidHelper: false,
    osEnvHelper: false,
    isSameHelper: false,
    signalType: false,
    customMathKinds: new Set<string>(),
  };
  for (const declaration of program.functions) {
    addTypeHelpers(declaration.returnType, declaration.returnContainer, sets);
    for (const param of declaration.params) {
      addTypeHelpers(param.type, param.container, sets);
    }
    if (declaration.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
    collectStatementHelpers(declaration.body, sets);
  }
  for (const variable of program.scriptVars ?? []) {
    addTypeHelpers(variable.type, variable.container, sets);
    if (variable.initializer !== undefined) {
      collectExpressionHelpers(variable.initializer, sets);
    }
  }
  collectStatementHelpers(program.statements, sets);
  for (const declaration of program.classes) {
    for (const field of declaration.fields) {
      addTypeHelpers(field.type, field.container, sets);
      if (field.initializer !== undefined) {
        collectExpressionHelpers(field.initializer, sets);
      } else if (field.type === "array") {
        sets.containerValues.add("GdArray");
      } else if (field.type === "dict") {
        sets.containerValues.add("GdDict");
      }
    }
    for (const method of declaration.methods) {
      addTypeHelpers(method.returnType, method.returnContainer, sets);
      for (const param of method.params) {
        addTypeHelpers(param.type, param.container, sets);
      }
      if (method.params.some((param) => param.rest === true)) sets.containerValues.add("GdArray");
      collectStatementHelpers(method.body, sets);
    }
  }

  if (sets.untypedDictKeyHelpers) {
    sets.containerTypes.add("Variant");
    sets.containerValues.add("variantNull");
    sets.runtimeValues.add("gdFormatFloat");
    sets.godotObjectFormatHelper = true;
  }
  if (sets.untypedDictBoxKeyHelper) {
    sets.containerTypes.add("Variant");
    sets.containerValues.add("variantInt");
    sets.containerValues.add("variantString");
    sets.containerValues.add("variantBool");
    sets.containerValues.add("variantNull");
  }
  if (sets.packedDictKeyHelper) sets.containerTypes.add("Variant");
  if (sets.variantMemberCallHelper) {
    sets.callableHashHelper = true;
    sets.godotObjectFormatHelper = true;
    sets.godotObjectIdHelper = true;
    sets.nodePathHashHelper = true;
    sets.padDecimalsHelper = true;
    sets.stringToIntHelper = true;
    sets.stringToFloatHelper = true;
  }
  const variantMemberBox = sets.variantMemberReadHelper || sets.variantMemberCallHelper || sets.variantIndexReadHelper;
  const variantMemberUnwrap =
    sets.variantMemberWriteHelper || sets.variantMemberCallHelper || sets.variantIndexReadHelper || sets.variantIndexWriteHelper;
  if (variantMemberBox || variantMemberUnwrap) {
    sets.containerTypes.add("Variant");
  }
  if (sets.variantMemberCallHelper) {
    sets.deferredCallHelper = true;
    sets.containerValues.add("gdHashValue");
    sets.containerValues.add("gdStringFormat");
    sets.containerValues.add("GdPackedByteArray");
    sets.containerValues.add("GdPackedStringArray");
    sets.containerValues.add("GdPackedFloat64Array");
    for (const name of [
      "gdStringUpper",
      "gdStringLower",
      "gdStringSubstr",
      "gdStringReplace",
      "gdStringFind",
      "gdStringContains",
      "gdStringBeginsWith",
      "gdStringEndsWith",
      "gdStringCount",
      "gdStringRfind",
      "gdStringTrimPrefix",
      "gdStringTrimSuffix",
      "gdStringLeft",
      "gdStringRight",
      "gdStringLpad",
      "gdStringRpad",
      "gdStringStripEdges",
      "gdStringLstrip",
      "gdStringRstrip",
      "gdStringRepeat",
      "gdStringReverse",
      "gdStringIsEmpty",
      "gdStringGetSlice",
      "gdStringGetSliceCount",
      "gdStringToCamelCase",
      "gdStringToPascalCase",
      "gdStringToSnakeCase",
      "gdStringToKebabCase",
      "gdStringCapitalize",
      "gdStringHash",
      "gdStringHexToInt",
      "gdStringBinToInt",
      "gdStringIsValidHexNumber",
      "gdStringIsValidInt",
      "gdStringIsValidFloat",
      "gdStringIsValidAsciiIdentifier",
      "gdStringIsValidHtmlColor",
      "gdStringIsValidUnicodeIdentifier",
      "gdStringIsValidIpAddress",
      "gdStringIsValidFilename",
      "gdStringValidateFilename",
      "gdStringValidateNodeName",
      "gdStringFindN",
      "gdStringRfindN",
      "gdStringCountN",
      "gdStringContainsN",
      "gdStringReplaceN",
      "gdStringInsert",
      "gdStringErase",
      "gdStringGetSliceC",
      "gdStringRemoveChar",
      "gdStringRemoveChars",
      "gdStringReplaceChar",
      "gdStringReplaceChars",
      "gdStringUnicodeAt",
      "gdStringUriEncode",
      "gdStringUriDecode",
      "gdStringUriFileDecode",
      "gdStringCEscape",
      "gdStringCUnescape",
      "gdStringJsonEscape",
      "gdStringXmlEscape",
      "gdStringXmlUnescape",
      "gdStringStripEscapes",
      "gdStringGetBaseDir",
      "gdStringGetBasename",
      "gdStringGetExtension",
      "gdStringGetFile",
      "gdStringPathJoin",
      "gdStringSimplifyPath",
      "gdStringIsAbsolutePath",
      "gdStringIsRelativePath",
      "gdStringMatch",
      "gdStringDedent",
      "gdStringIndent",
      "gdStringSimilarity",
      "gdStringIsSubsequenceOf",
      "gdStringCaseCompareTo",
      "gdStringNaturalCompare",
      "gdStringSplitFloats",
      "gdStringRsplit",
      "gdStringToAsciiBuffer",
      "gdStringToUtf8Buffer",
      "gdStringToUtf16Buffer",
      "gdStringToUtf32Buffer",
      "gdStringToWcharBuffer",
      "gdStringHexDecode",
      "gdStringMd5Bytes",
      "gdStringMd5Text",
      "gdStringSha1Bytes",
      "gdStringSha1Text",
      "gdStringSha256Bytes",
      "gdStringSha256Text",
      "gdStringPadZeros",
      "gdStringJoin",
      "gdStringBigrams",
    ]) {
      sets.runtimeValues.add(name);
    }
  }
  if (variantMemberBox) {
    sets.containerValues.add("variantInt");
    sets.containerValues.add("variantFloat");
    sets.containerValues.add("variantString");
    sets.containerValues.add("variantBool");
    sets.containerValues.add("variantNull");
    sets.containerValues.add("GdArray");
    sets.containerValues.add("GdDict");
    sets.containerValues.add("GdVector2");
    sets.containerValues.add("GdVector2i");
    sets.containerValues.add("GdVector3");
    sets.containerValues.add("GdVector3i");
    sets.containerValues.add("GdVector4");
    sets.containerValues.add("GdVector4i");
    sets.containerValues.add("GdRect2");
    sets.containerValues.add("GdRect2i");
    sets.containerValues.add("GdColor");
    sets.containerValues.add("GdPlane");
    sets.containerValues.add("GdQuaternion");
    sets.containerValues.add("GdPackedByteArray");
    sets.containerValues.add("GdPackedInt32Array");
    sets.containerValues.add("GdPackedInt64Array");
    sets.containerValues.add("GdPackedFloat32Array");
    sets.containerValues.add("GdPackedFloat64Array");
    sets.containerValues.add("GdPackedStringArray");
    sets.containerValues.add("GdPackedVector2Array");
    sets.containerValues.add("GdPackedVector3Array");
    sets.containerValues.add("GdPackedVector4Array");
    sets.containerValues.add("GdPackedColorArray");
    sets.godotObjectFormatHelper = true;
  }
  for (const kind of [
    ...sets.variantAsMathKinds,
    ...sets.dictMathKeyEncodeKinds,
    ...sets.dictMathKeyDecodeKinds,
    ...[...sets.mathKeyDictPrintSpecs].map((spec) => spec.split("|")[0] ?? ""),
  ]) {
    if (customMathVariantInfo(kind) !== undefined) sets.customMathKinds.add(kind);
  }
  if (sets.customMathKinds.has("transform3d")) {
    sets.customMathKinds.add("basis");
    sets.customMathKinds.add("aabb");
  }
  if (sets.customMathKinds.has("transform2d")) {
    sets.containerValues.add("GdVector2");
    sets.containerValues.add("GdRect2");
  }
  if (sets.customMathKinds.has("projection")) {
    sets.customMathKinds.add("aabb");
    sets.containerValues.add("GdVector2");
    sets.containerValues.add("GdVector3");
    sets.containerValues.add("GdRect2");
    sets.containerValues.add("GdPlane");
  }
  if (
    sets.customMathKinds.has("basis") ||
    sets.customMathKinds.has("transform3d") ||
    sets.customMathKinds.has("aabb")
  ) {
    sets.containerValues.add("GdVector3");
  }
  if (sets.customMathKinds.has("aabb")) sets.containerValues.add("GdPlane");
  if (sets.customMathKinds.has("basis")) sets.containerValues.add("GdQuaternion");
  if (sets.customMathKinds.has("projection")) sets.containerValues.add("GdVector4");
  if (sets.sceneNodeHelper) {
    sets.runtimeValues.add("gdStringMatch");
    sets.runtimeValues.add("gdPrint");
    sets.containerTypes.add("Variant");
    sets.containerValues.add("GdDict");
    sets.containerValues.add("GdArray");
    sets.containerValues.add("variantInt");
    sets.deferredCallHelper = true;
  }
  const runtimeImport = `import { ${importClause(sets.runtimeValues, sets.runtimeTypes)} } from "@gd2js/runtime";`;
  const containerClause = importClause(sets.containerValues, sets.containerTypes);
  const containerImport = containerClause === "" ? [] : [`import { ${containerClause} } from "@gd2js/containers";`];
  const hasSignals =
    sets.signalType || sets.sceneNodeHelper || program.classes.some((declaration) => declaration.signals.length > 0) || program.signals.length > 0;
  const signalHelper = hasSignals
    ? [
        "class $GdSignal {",
        "  readonly $name: string;",
        "  readonly $owner: object | null;",
        "  $listeners: Array<{ callback: (...args: never[]) => void; flags: number }> = [];",
        "  constructor($name = \"\", $owner: object | null = null) {",
        "    this.$name = $name;",
        "    this.$owner = $owner;",
        "  }",
        "  connect(callable: (...args: never[]) => void, flags = 0): void {",
        "    if (!this.is_connected(callable)) this.$listeners.push({ callback: callable, flags });",
        "  }",
        "  disconnect(callable: (...args: never[]) => void): void {",
        "    const index = this.$listeners.findIndex((entry) => entry.callback === callable);",
        "    if (index >= 0) {",
        "      this.$listeners.splice(index, 1);",
        "    }",
        "  }",
        "  is_connected(callable: (...args: never[]) => void): boolean {",
        "    return this.$listeners.some((entry) => entry.callback === callable);",
        "  }",
        "  emit(...args: never[]): void {",
        "    for (const entry of [...this.$listeners]) {",
        "      if ((entry.flags & 4) !== 0) this.disconnect(entry.callback);",
        "      entry.callback(...args);",
        "    }",
        "  }",
        "}",
        "",
      ]
    : [];
  const transform2dHelper = sets.customMathKinds.has("transform2d")
    ? [
        "class $GdTransform2D {",
        "  x: GdVector2;",
        "  y: GdVector2;",
        "  origin: GdVector2;",
        "  constructor(a?: $GdTransform2D | number | GdVector2, b?: GdVector2, c?: number | GdVector2, d?: GdVector2) {",
        "    if (a === undefined) {",
        "      this.x = new GdVector2(1, 0);",
        "      this.y = new GdVector2(0, 1);",
        "      this.origin = new GdVector2(0, 0);",
        "      return;",
        "    }",
        "    if (a instanceof $GdTransform2D) {",
        "      this.x = a.x.copy();",
        "      this.y = a.y.copy();",
        "      this.origin = a.origin.copy();",
        "      return;",
        "    }",
        "    if (typeof a === \"number\") {",
        "      const rotation = Math.fround(a);",
        "      if (b !== undefined && c === undefined) {",
        "        const cos = Math.fround(Math.cos(rotation));",
        "        const sin = Math.fround(Math.sin(rotation));",
        "        this.x = new GdVector2(cos, sin);",
        "        this.y = new GdVector2(-sin, cos);",
        "        this.origin = b.copy();",
        "        return;",
        "      }",
        "      if (b !== undefined && typeof c === \"number\" && d !== undefined) {",
        "        const cos = Math.fround(Math.cos(rotation));",
        "        const sin = Math.fround(Math.sin(rotation));",
        "        const skew = Math.fround(rotation + c);",
        "        this.x = new GdVector2(cos * b.x, sin * b.x);",
        "        this.y = new GdVector2(-Math.sin(skew) * b.y, Math.cos(skew) * b.y);",
        "        this.origin = d.copy();",
        "        return;",
        "      }",
        "    }",
        "    if (a instanceof GdVector2 && b !== undefined && c instanceof GdVector2) {",
        "      this.x = a.copy();",
        "      this.y = b.copy();",
        "      this.origin = c.copy();",
        "      return;",
        "    }",
        "    this.x = new GdVector2(1, 0);",
        "    this.y = new GdVector2(0, 1);",
        "    this.origin = new GdVector2(0, 0);",
        "  }",
        "  copy(): $GdTransform2D { return new $GdTransform2D(this.x.copy(), this.y.copy(), this.origin.copy()); }",
        "  equals(other: $GdTransform2D): boolean { return this.x.equals(other.x) && this.y.equals(other.y) && this.origin.equals(other.origin); }",
        "  negate(): $GdTransform2D { return new $GdTransform2D(this.x.negate(), this.y.negate(), this.origin.negate()); }",
        "  toPrintString(): string { return \"[X: \" + this.x.toPrintString() + \", Y: \" + this.y.toPrintString() + \", O: \" + this.origin.toPrintString() + \"]\"; }",
        "  scale(scalar: number): $GdTransform2D { return new $GdTransform2D(this.x.scale(scalar), this.y.scale(scalar), this.origin.scale(scalar)); }",
        "  divScalar(scalar: number): $GdTransform2D { return new $GdTransform2D(this.x.divScalar(scalar), this.y.divScalar(scalar), this.origin.divScalar(scalar)); }",
        "  mulTransform(other: $GdTransform2D): $GdTransform2D {",
        "    const rx = this.x.scale(other.x.x).add(this.y.scale(other.x.y));",
        "    const ry = this.x.scale(other.y.x).add(this.y.scale(other.y.y));",
        "    const ro = this.x.scale(other.origin.x).add(this.y.scale(other.origin.y)).add(this.origin);",
        "    return new $GdTransform2D(rx, ry, ro);",
        "  }",
        "  xform(v: GdVector2): GdVector2 { return this.basisXform(v).add(this.origin); }",
        "  basisXform(v: GdVector2): GdVector2 { return this.x.scale(v.x).add(this.y.scale(v.y)); }",
        "  basisXformInv(v: GdVector2): GdVector2 { return new GdVector2(this.x.dot(v), this.y.dot(v)); }",
        "  determinant(): number { return Math.fround(this.x.x * this.y.y - this.x.y * this.y.x); }",
        "  inverse(): $GdTransform2D {",
        "    const invX = new GdVector2(this.x.x, this.y.x);",
        "    const invY = new GdVector2(this.x.y, this.y.y);",
        "    const invOrigin = this.basisXform(this.origin.negate());",
        "    return new $GdTransform2D(invX, invY, invOrigin);",
        "  }",
        "  affineInverse(): $GdTransform2D {",
        "    const det = this.determinant();",
        "    const invX = new GdVector2(this.y.y / det, -this.x.y / det);",
        "    const invY = new GdVector2(-this.y.x / det, this.x.x / det);",
        "    const invOrigin = invX.scale(-this.origin.x).add(invY.scale(-this.origin.y));",
        "    return new $GdTransform2D(invX, invY, invOrigin);",
        "  }",
        "  getOrigin(): GdVector2 { return this.origin.copy(); }",
        "  getRotation(): number { return this.x.angle(); }",
        "  getScale(): GdVector2 { const sx = this.determinant() < 0 ? -this.x.length() : this.x.length(); return new GdVector2(sx, this.y.length()); }",
        "  getSkew(): number { return Math.fround(this.x.angleTo(this.y) - Math.fround(Math.PI / 2)); }",
        "  isEqualApprox(other: $GdTransform2D): boolean { return this.x.isEqualApprox(other.x) && this.y.isEqualApprox(other.y) && this.origin.isEqualApprox(other.origin); }",
        "  isFinite(): boolean { return this.x.isFinite() && this.y.isFinite() && this.origin.isFinite(); }",
        "  isConformal(): boolean { const lx = this.x.lengthSquared(); const ly = this.y.lengthSquared(); return Math.abs(lx - ly) <= 0.00001 && Math.abs(this.x.dot(this.y)) <= 0.00001; }",
        "  orthonormalized(): $GdTransform2D { const nx = this.x.normalized(); let ny = this.y.sub(nx.scale(nx.dot(this.y))); if (nx.cross(ny) < 0) ny = ny.negate(); return new $GdTransform2D(nx, ny.normalized(), this.origin.copy()); }",
        "  rotated(angle: number): $GdTransform2D { const r = new $GdTransform2D(angle, new GdVector2(0, 0)); return r.mulTransform(this); }",
        "  rotatedLocal(angle: number): $GdTransform2D { const r = new $GdTransform2D(angle, new GdVector2(0, 0)); return this.mulTransform(r); }",
        "  scaled(scale: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.mul(scale), this.y.mul(scale), this.origin.mul(scale)); }",
        "  scaledLocal(scale: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.mul(scale), this.y.mul(scale), this.origin.copy()); }",
        "  translated(offset: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.copy(), this.y.copy(), this.origin.add(offset)); }",
        "  translatedLocal(offset: GdVector2): $GdTransform2D { return new $GdTransform2D(this.x.copy(), this.y.copy(), this.x.scale(offset.x).add(this.y.scale(offset.y)).add(this.origin)); }",
        "  lookingAt(target: GdVector2): $GdTransform2D { const dir = target.sub(this.origin); if (dir.lengthSquared() === 0) return new $GdTransform2D(new GdVector2(1, 0), new GdVector2(0, 1), this.origin.copy()); const d = dir.normalized(); return new $GdTransform2D(new GdVector2(d.x, d.y), new GdVector2(-d.y, d.x), this.origin.copy()); }",
        "  interpolateWith(other: $GdTransform2D, weight: number): $GdTransform2D {",
        "    const p = Math.fround(weight);",
        "    const r1 = this.getRotation(); const r2 = other.getRotation();",
        "    const k1 = this.getSkew(); const k2 = other.getSkew();",
        "    const rotation = r1 + Math.atan2(Math.sin(r2 - r1), Math.cos(r2 - r1)) * p;",
        "    const skew = k1 + Math.atan2(Math.sin(k2 - k1), Math.cos(k2 - k1)) * p;",
        "    const scale = this.getScale().lerp(other.getScale(), p);",
        "    const origin = this.origin.lerp(other.origin, p);",
        "    return new $GdTransform2D(rotation, scale, skew, origin);",
        "  }",
        "  mulRect(rect: GdRect2): GdRect2 {",
        "    const position = rect.getPosition();",
        "    const size = rect.getSize();",
        "    const a = this.xform(position);",
        "    const b = this.xform(new GdVector2(position.x + size.x, position.y));",
        "    const c = this.xform(new GdVector2(position.x, position.y + size.y));",
        "    const d = this.xform(new GdVector2(position.x + size.x, position.y + size.y));",
        "    const minX = Math.min(a.x, b.x, c.x, d.x);",
        "    const minY = Math.min(a.y, b.y, c.y, d.y);",
        "    const maxX = Math.max(a.x, b.x, c.x, d.x);",
        "    const maxY = Math.max(a.y, b.y, c.y, d.y);",
        "    return new GdRect2(new GdVector2(minX, minY), new GdVector2(maxX - minX, maxY - minY));",
        "  }",
        "  at(index: number): GdVector2 { if (index === 0) return this.x.copy(); if (index === 1) return this.y.copy(); if (index === 2) return this.origin.copy(); throw new RangeError(\"Transform2D index out of range\"); }",
        "}",
        "",
      ]
    : [];
  const basisHelper = sets.customMathKinds.has("basis")
    ? [
        "class $GdBasis {",
        "  x: GdVector3;",
        "  y: GdVector3;",
        "  z: GdVector3;",
        "  constructor(a?: $GdBasis | GdVector3 | number, b?: GdVector3 | number, c?: GdVector3) {",
        "    if (a === undefined) {",
        "      this.x = new GdVector3(1, 0, 0);",
        "      this.y = new GdVector3(0, 1, 0);",
        "      this.z = new GdVector3(0, 0, 1);",
        "      return;",
        "    }",
        "    if (a instanceof $GdBasis) {",
        "      this.x = a.x.copy();",
        "      this.y = a.y.copy();",
        "      this.z = a.z.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && typeof b === \"number\") {",
        "      const axis = a.normalized();",
        "      const angle = Math.fround(b);",
        "      const cos = Math.fround(Math.cos(angle));",
        "      const sin = Math.fround(Math.sin(angle));",
        "      const t = Math.fround(1 - cos);",
        "      this.x = new GdVector3(t * axis.x * axis.x + cos, t * axis.x * axis.y + sin * axis.z, t * axis.x * axis.z - sin * axis.y);",
        "      this.y = new GdVector3(t * axis.x * axis.y - sin * axis.z, t * axis.y * axis.y + cos, t * axis.y * axis.z + sin * axis.x);",
        "      this.z = new GdVector3(t * axis.x * axis.z + sin * axis.y, t * axis.y * axis.z - sin * axis.x, t * axis.z * axis.z + cos);",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && b instanceof GdVector3 && c instanceof GdVector3) {",
        "      this.x = a.copy();",
        "      this.y = b.copy();",
        "      this.z = c.copy();",
        "      return;",
        "    }",
        "    this.x = new GdVector3(1, 0, 0);",
        "    this.y = new GdVector3(0, 1, 0);",
        "    this.z = new GdVector3(0, 0, 1);",
        "  }",
        "  copy(): $GdBasis { return new $GdBasis(this.x.copy(), this.y.copy(), this.z.copy()); }",
        "  equals(other: $GdBasis): boolean { return this.x.equals(other.x) && this.y.equals(other.y) && this.z.equals(other.z); }",
        "  toPrintString(): string { return \"[X: \" + this.x.toPrintString() + \", Y: \" + this.y.toPrintString() + \", Z: \" + this.z.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.x.x, this.x.y, this.x.z, this.y.x, this.y.y, this.y.z, this.z.x, this.z.y, this.z.z].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdBasis { const p = key.split(\",\").map(Number); return new $GdBasis(new GdVector3(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0), new GdVector3(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0), new GdVector3(p[6] ?? 0, p[7] ?? 0, p[8] ?? 0)); }",
        "  mulVector(v: GdVector3): GdVector3 { return this.x.scale(v.x).add(this.y.scale(v.y)).add(this.z.scale(v.z)); }",
        "  mulBasis(other: $GdBasis): $GdBasis { return new $GdBasis(this.mulVector(other.x), this.mulVector(other.y), this.mulVector(other.z)); }",
        "  determinant(): number { return Math.fround(this.x.dot(this.y.cross(this.z))); }",
        "  transposed(): $GdBasis { return new $GdBasis(new GdVector3(this.x.x, this.y.x, this.z.x), new GdVector3(this.x.y, this.y.y, this.z.y), new GdVector3(this.x.z, this.y.z, this.z.z)); }",
        "  inverse(): $GdBasis {",
        "    const det = this.determinant();",
        "    const c0 = this.y.cross(this.z);",
        "    const c1 = this.z.cross(this.x);",
        "    const c2 = this.x.cross(this.y);",
        "    return new $GdBasis(new GdVector3(c0.x / det, c1.x / det, c2.x / det), new GdVector3(c0.y / det, c1.y / det, c2.y / det), new GdVector3(c0.z / det, c1.z / det, c2.z / det));",
        "  }",
        "  scale(scalar: number): $GdBasis { return new $GdBasis(this.x.scale(scalar), this.y.scale(scalar), this.z.scale(scalar)); }",
        "  scaled(scale: GdVector3): $GdBasis { return new $GdBasis(this.x.mul(scale), this.y.mul(scale), this.z.mul(scale)); }",
        "  getScale(): GdVector3 { return new GdVector3(this.x.length(), this.y.length(), this.z.length()); }",
        "  tdotx(withVec: GdVector3): number { return this.x.dot(withVec); }",
        "  tdoty(withVec: GdVector3): number { return this.y.dot(withVec); }",
        "  tdotz(withVec: GdVector3): number { return this.z.dot(withVec); }",
        "  getEuler(order = 2): GdVector3 { return this.getRotationQuaternion().getEuler(order); }",
        "  getRotationQuaternion(): GdQuaternion {",
        "    const xx = this.x.x; const xy = this.x.y; const xz = this.x.z;",
        "    const yx = this.y.x; const yy = this.y.y; const yz = this.y.z;",
        "    const zx = this.z.x; const zy = this.z.y; const zz = this.z.z;",
        "    const trace = xx + yy + zz;",
        "    if (trace > 0) { const s = Math.sqrt(trace + 1) * 2; return new GdQuaternion((yz - zy) / s, (zx - xz) / s, (xy - yx) / s, 0.25 * s); }",
        "    if (xx > yy && xx > zz) { const s = Math.sqrt(1 + xx - yy - zz) * 2; return new GdQuaternion(0.25 * s, (yx + xy) / s, (zx + xz) / s, (yz - zy) / s); }",
        "    if (yy > zz) { const s = Math.sqrt(1 + yy - xx - zz) * 2; return new GdQuaternion((yx + xy) / s, 0.25 * s, (zy + yz) / s, (zx - xz) / s); }",
        "    const s = Math.sqrt(1 + zz - xx - yy) * 2;",
        "    return new GdQuaternion((zx + xz) / s, (zy + yz) / s, 0.25 * s, (xy - yx) / s);",
        "  }",
        "  static fromQuaternion(q: GdQuaternion): $GdBasis {",
        "    const qn = q.normalized();",
        "    const x = qn.x; const y = qn.y; const z = qn.z; const w = qn.w;",
        "    const xx = x * x; const yy = y * y; const zz = z * z;",
        "    const xy = x * y; const xz = x * z; const yz = y * z;",
        "    const wx = w * x; const wy = w * y; const wz = w * z;",
        "    return new $GdBasis(new GdVector3(1 - 2 * (yy + zz), 2 * (xy + wz), 2 * (xz - wy)), new GdVector3(2 * (xy - wz), 1 - 2 * (xx + zz), 2 * (yz + wx)), new GdVector3(2 * (xz + wy), 2 * (yz - wx), 1 - 2 * (xx + yy)));",
        "  }",
        "  slerp(to: $GdBasis, weight: number): $GdBasis {",
        "    const fromQ = this.getRotationQuaternion();",
        "    const toQ = to.getRotationQuaternion();",
        "    const basis = $GdBasis.fromQuaternion(fromQ.slerp(toQ, weight));",
        "    return basis.scaled(this.getScale().lerp(to.getScale(), weight));",
        "  }",
        "  isEqualApprox(other: $GdBasis): boolean { return this.x.isEqualApprox(other.x) && this.y.isEqualApprox(other.y) && this.z.isEqualApprox(other.z); }",
        "  isFinite(): boolean { return this.x.isFinite() && this.y.isFinite() && this.z.isFinite(); }",
        "  static fromScale(scale: GdVector3): $GdBasis { return new $GdBasis(new GdVector3(scale.x, 0, 0), new GdVector3(0, scale.y, 0), new GdVector3(0, 0, scale.z)); }",
        "  static fromEuler(euler: GdVector3, order = 2): $GdBasis {",
        "    const cx = Math.cos(euler.x); const sx = Math.sin(euler.x);",
        "    const cy = Math.cos(euler.y); const sy = Math.sin(euler.y);",
        "    const cz = Math.cos(euler.z); const sz = Math.sin(euler.z);",
        "    const rx = new $GdBasis(new GdVector3(1, 0, 0), new GdVector3(0, cx, sx), new GdVector3(0, -sx, cx));",
        "    const ry = new $GdBasis(new GdVector3(cy, 0, -sy), new GdVector3(0, 1, 0), new GdVector3(sy, 0, cy));",
        "    const rz = new $GdBasis(new GdVector3(cz, sz, 0), new GdVector3(-sz, cz, 0), new GdVector3(0, 0, 1));",
        "    if (order === 1) return rx.mulBasis(rz).mulBasis(ry);",
        "    if (order === 2) return ry.mulBasis(rx).mulBasis(rz);",
        "    if (order === 3) return ry.mulBasis(rz).mulBasis(rx);",
        "    if (order === 4) return rz.mulBasis(rx).mulBasis(ry);",
        "    if (order === 5) return rz.mulBasis(ry).mulBasis(rx);",
        "    return rx.mulBasis(ry).mulBasis(rz);",
        "  }",
        "  static lookAtDirection(direction: GdVector3, up: GdVector3, useModelFront: boolean): $GdBasis {",
        "    if (direction.lengthSquared() === 0) return new $GdBasis();",
        "    const unit = direction.normalized();",
        "    const z = useModelFront ? unit : unit.negate();",
        "    let x = up.cross(z);",
        "    if (x.lengthSquared() < 0.0000001) x = new GdVector3(1, 0, 0);",
        "    x = x.normalized();",
        "    const y = z.cross(x).normalized();",
        "    return new $GdBasis(x, y, z);",
        "  }",
        "  static lookingAt(target: GdVector3, up: GdVector3 = new GdVector3(0, 1, 0), useModelFront = false): $GdBasis { return $GdBasis.lookAtDirection(target, up, useModelFront); }",
        "  rotated(axis: GdVector3, angle: number): $GdBasis { return new $GdBasis(axis, angle).mulBasis(this); }",
        "  orthonormalized(): $GdBasis {",
        "    const nx = this.x.normalized();",
        "    const ny = this.y.sub(nx.scale(nx.dot(this.y))).normalized();",
        "    let nz = this.z.sub(nx.scale(nx.dot(this.z))).sub(ny.scale(ny.dot(this.z))).normalized();",
        "    if (this.determinant() < 0) nz = nz.negate();",
        "    return new $GdBasis(nx, ny, nz);",
        "  }",
        "}",
        "",
      ]
    : [];
  const aabbHelper = sets.customMathKinds.has("aabb")
    ? [
        "class $GdAABB {",
        "  position: GdVector3;",
        "  size: GdVector3;",
        "  constructor(a?: $GdAABB | GdVector3, b?: GdVector3) {",
        "    if (a === undefined) {",
        "      this.position = new GdVector3(0, 0, 0);",
        "      this.size = new GdVector3(0, 0, 0);",
        "      return;",
        "    }",
        "    if (a instanceof $GdAABB) {",
        "      this.position = a.position.copy();",
        "      this.size = a.size.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && b !== undefined) {",
        "      this.position = a.copy();",
        "      this.size = b.copy();",
        "      return;",
        "    }",
        "    this.position = new GdVector3(0, 0, 0);",
        "    this.size = new GdVector3(0, 0, 0);",
        "  }",
        "  copy(): $GdAABB { return new $GdAABB(this.position.copy(), this.size.copy()); }",
        "  equals(other: $GdAABB): boolean { return this.position.equals(other.position) && this.size.equals(other.size); }",
        "  toPrintString(): string { return \"[P: \" + this.position.toPrintString() + \", S: \" + this.size.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.position.x, this.position.y, this.position.z, this.size.x, this.size.y, this.size.z].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdAABB { const p = key.split(\",\").map(Number); return new $GdAABB(new GdVector3(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0), new GdVector3(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0)); }",
        "  getCenter(): GdVector3 { return this.position.add(this.size.scale(0.5)); }",
        "  getVolume(): number { return Math.fround(this.size.x * this.size.y * this.size.z); }",
        "  hasPoint(point: GdVector3): boolean { return point.x >= this.position.x && point.x <= this.position.x + this.size.x && point.y >= this.position.y && point.y <= this.position.y + this.size.y && point.z >= this.position.z && point.z <= this.position.z + this.size.z; }",
        "  intersects(other: $GdAABB): boolean { const end = this.position.add(this.size); const otherEnd = other.position.add(other.size); return this.position.x < otherEnd.x && end.x > other.position.x && this.position.y < otherEnd.y && end.y > other.position.y && this.position.z < otherEnd.z && end.z > other.position.z; }",
        "  encloses(other: $GdAABB): boolean { const end = this.position.add(this.size); const otherEnd = other.position.add(other.size); return other.position.x >= this.position.x && other.position.y >= this.position.y && other.position.z >= this.position.z && otherEnd.x <= end.x && otherEnd.y <= end.y && otherEnd.z <= end.z; }",
        "  merge(other: $GdAABB): $GdAABB {",
        "    const end = this.position.add(this.size);",
        "    const otherEnd = other.position.add(other.size);",
        "    const min = new GdVector3(Math.min(this.position.x, other.position.x), Math.min(this.position.y, other.position.y), Math.min(this.position.z, other.position.z));",
        "    const max = new GdVector3(Math.max(end.x, otherEnd.x), Math.max(end.y, otherEnd.y), Math.max(end.z, otherEnd.z));",
        "    return new $GdAABB(min, max.sub(min));",
        "  }",
        "  expand(point: GdVector3): $GdAABB { return this.merge(new $GdAABB(point, new GdVector3(0, 0, 0))); }",
        "  intersection(other: $GdAABB): $GdAABB { if (!this.intersects(other)) return new $GdAABB(); const min = new GdVector3(Math.max(this.position.x, other.position.x), Math.max(this.position.y, other.position.y), Math.max(this.position.z, other.position.z)); const end = this.position.add(this.size); const otherEnd = other.position.add(other.size); const max = new GdVector3(Math.min(end.x, otherEnd.x), Math.min(end.y, otherEnd.y), Math.min(end.z, otherEnd.z)); return new $GdAABB(min, max.sub(min)); }",
        "  grow(amount: number): $GdAABB { const delta = new GdVector3(amount, amount, amount); return new $GdAABB(this.position.sub(delta), this.size.add(delta.scale(2))); }",
        "  abs(): $GdAABB { const end = this.position.add(this.size); const min = new GdVector3(Math.min(this.position.x, end.x), Math.min(this.position.y, end.y), Math.min(this.position.z, end.z)); const max = new GdVector3(Math.max(this.position.x, end.x), Math.max(this.position.y, end.y), Math.max(this.position.z, end.z)); return new $GdAABB(min, max.sub(min)); }",
        "  isEqualApprox(other: $GdAABB): boolean { return this.position.isEqualApprox(other.position) && this.size.isEqualApprox(other.size); }",
        "  isFinite(): boolean { return this.position.isFinite() && this.size.isFinite(); }",
        "  hasVolume(): boolean { return this.size.x > 0 && this.size.y > 0 && this.size.z > 0; }",
        "  hasSurface(): boolean { return this.size.x !== 0 || this.size.y !== 0 || this.size.z !== 0; }",
        "  getSupport(direction: GdVector3): GdVector3 { return new GdVector3(direction.x > 0 ? this.position.x + this.size.x : this.position.x, direction.y > 0 ? this.position.y + this.size.y : this.position.y, direction.z > 0 ? this.position.z + this.size.z : this.position.z); }",
        "  getLongestAxisIndex(): number { const s = [this.size.x, this.size.y, this.size.z]; let axis = 0; for (let i = 1; i < 3; i += 1) { if ((s[i] ?? 0) > (s[axis] ?? 0)) axis = i; } return axis; }",
        "  getLongestAxis(): GdVector3 { const axis = this.getLongestAxisIndex(); return axis === 0 ? new GdVector3(1, 0, 0) : axis === 1 ? new GdVector3(0, 1, 0) : new GdVector3(0, 0, 1); }",
        "  getLongestAxisSize(): number { const axis = this.getLongestAxisIndex(); return axis === 0 ? this.size.x : axis === 1 ? this.size.y : this.size.z; }",
        "  getShortestAxisIndex(): number { const s = [this.size.x, this.size.y, this.size.z]; let axis = 0; for (let i = 1; i < 3; i += 1) { if ((s[i] ?? 0) < (s[axis] ?? 0)) axis = i; } return axis; }",
        "  getShortestAxis(): GdVector3 { const axis = this.getShortestAxisIndex(); return axis === 0 ? new GdVector3(1, 0, 0) : axis === 1 ? new GdVector3(0, 1, 0) : new GdVector3(0, 0, 1); }",
        "  getShortestAxisSize(): number { const axis = this.getShortestAxisIndex(); return axis === 0 ? this.size.x : axis === 1 ? this.size.y : this.size.z; }",
        "  getEndpoint(index: number): GdVector3 { const end = this.position.add(this.size); return new GdVector3((index & 4) !== 0 ? end.x : this.position.x, (index & 2) !== 0 ? end.y : this.position.y, (index & 1) !== 0 ? end.z : this.position.z); }",
        "  intersectsPlane(plane: GdPlane): boolean { const n = plane.normal; const base = n.dot(this.position) - plane.d; const dx = n.x * this.size.x; const dy = n.y * this.size.y; const dz = n.z * this.size.z; const min = base + Math.min(0, dx) + Math.min(0, dy) + Math.min(0, dz); const max = base + Math.max(0, dx) + Math.max(0, dy) + Math.max(0, dz); return min <= 0 && max >= 0; }",
        "  intersectsRay(from: GdVector3, direction: GdVector3): { readonly kind: \"vector3\"; readonly value: GdVector3 } | { readonly kind: \"null\" } { return this.intersectRaySegment(from, direction, false); }",
        "  intersectsSegment(from: GdVector3, to: GdVector3): { readonly kind: \"vector3\"; readonly value: GdVector3 } | { readonly kind: \"null\" } { return this.intersectRaySegment(from, to.sub(from), true); }",
        "  intersectRaySegment(from: GdVector3, direction: GdVector3, segment: boolean): { readonly kind: \"vector3\"; readonly value: GdVector3 } | { readonly kind: \"null\" } {",
        "    let tmin = segment ? 0 : -Infinity;",
        "    let tmax = segment ? 1 : Infinity;",
        "    const pos = [this.position.x, this.position.y, this.position.z];",
        "    const size = [this.size.x, this.size.y, this.size.z];",
        "    const origin = [from.x, from.y, from.z];",
        "    const dir = [direction.x, direction.y, direction.z];",
        "    for (let i = 0; i < 3; i += 1) {",
        "      const d = dir[i] ?? 0;",
        "      const o = origin[i] ?? 0;",
        "      const lo = pos[i] ?? 0;",
        "      const hi = lo + (size[i] ?? 0);",
        "      if (Math.abs(d) < 1e-12) {",
        "        if (o < lo || o > hi) return { kind: \"null\" };",
        "        continue;",
        "      }",
        "      let t1 = (lo - o) / d;",
        "      let t2 = (hi - o) / d;",
        "      if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }",
        "      if (t1 > tmin) tmin = t1;",
        "      if (t2 < tmax) tmax = t2;",
        "      if (tmin > tmax) return { kind: \"null\" };",
        "    }",
        "    if (tmax < 0 || tmin > tmax) return { kind: \"null\" };",
        "    const t = tmin < 0 ? 0 : tmin;",
        "    return { kind: \"vector3\", value: from.add(direction.scale(t)) };",
        "  }",
        "}",
        "",
      ]
    : [];
  const transform3dHelper = sets.customMathKinds.has("transform3d")
    ? [
        "class $GdTransform3D {",
        "  basis: $GdBasis;",
        "  origin: GdVector3;",
        "  constructor(a?: $GdTransform3D | $GdBasis | GdVector3, b?: GdVector3, c?: GdVector3, d?: GdVector3) {",
        "    if (a === undefined) {",
        "      this.basis = new $GdBasis();",
        "      this.origin = new GdVector3(0, 0, 0);",
        "      return;",
        "    }",
        "    if (a instanceof $GdTransform3D) {",
        "      this.basis = a.basis.copy();",
        "      this.origin = a.origin.copy();",
        "      return;",
        "    }",
        "    if (a instanceof $GdBasis && b instanceof GdVector3) {",
        "      this.basis = a.copy();",
        "      this.origin = b.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector3 && b instanceof GdVector3 && c instanceof GdVector3 && d instanceof GdVector3) {",
        "      this.basis = new $GdBasis(a, b, c);",
        "      this.origin = d.copy();",
        "      return;",
        "    }",
        "    this.basis = new $GdBasis();",
        "    this.origin = new GdVector3(0, 0, 0);",
        "  }",
        "  copy(): $GdTransform3D { return new $GdTransform3D(this.basis.copy(), this.origin.copy()); }",
        "  equals(other: $GdTransform3D): boolean { return this.basis.equals(other.basis) && this.origin.equals(other.origin); }",
        "  toPrintString(): string { return \"[X: \" + this.basis.x.toPrintString() + \", Y: \" + this.basis.y.toPrintString() + \", Z: \" + this.basis.z.toPrintString() + \", O: \" + this.origin.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.basis.x.x, this.basis.x.y, this.basis.x.z, this.basis.y.x, this.basis.y.y, this.basis.y.z, this.basis.z.x, this.basis.z.y, this.basis.z.z, this.origin.x, this.origin.y, this.origin.z].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdTransform3D { const p = key.split(\",\").map(Number); return new $GdTransform3D(new $GdBasis(new GdVector3(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0), new GdVector3(p[3] ?? 0, p[4] ?? 0, p[5] ?? 0), new GdVector3(p[6] ?? 0, p[7] ?? 0, p[8] ?? 0)), new GdVector3(p[9] ?? 0, p[10] ?? 0, p[11] ?? 0)); }",
        "  xform(v: GdVector3): GdVector3 { return this.basis.mulVector(v).add(this.origin); }",
        "  basisXform(v: GdVector3): GdVector3 { return this.basis.mulVector(v); }",
        "  basisXformInv(v: GdVector3): GdVector3 { return this.basis.transposed().mulVector(v); }",
        "  inverse(): $GdTransform3D { const invBasis = this.basis.transposed(); return new $GdTransform3D(invBasis, invBasis.mulVector(this.origin.negate())); }",
        "  affineInverse(): $GdTransform3D { const invBasis = this.basis.inverse(); return new $GdTransform3D(invBasis, invBasis.mulVector(this.origin.negate())); }",
        "  orthonormalized(): $GdTransform3D { return new $GdTransform3D(this.basis.orthonormalized(), this.origin.copy()); }",
        "  rotated(axis: GdVector3, angle: number): $GdTransform3D { const $r = new $GdBasis(axis, angle); return new $GdTransform3D($r.mulBasis(this.basis), $r.mulVector(this.origin)); }",
        "  rotatedLocal(axis: GdVector3, angle: number): $GdTransform3D { const $r = new $GdBasis(axis, angle); return new $GdTransform3D(this.basis.mulBasis($r), this.origin.copy()); }",
        "  scaled(scale: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.scaled(scale), this.origin.mul(scale)); }",
        "  scaledLocal(scale: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.scaled(scale), this.origin.copy()); }",
        "  translated(offset: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.copy(), this.origin.add(offset)); }",
        "  translatedLocal(offset: GdVector3): $GdTransform3D { return new $GdTransform3D(this.basis.copy(), this.origin.add(this.basis.mulVector(offset))); }",
        "  lookingAt(target: GdVector3, up: GdVector3 = new GdVector3(0, 1, 0), useModelFront = false): $GdTransform3D { return new $GdTransform3D($GdBasis.lookAtDirection(target.sub(this.origin), up, useModelFront), this.origin.copy()); }",
        "  interpolateWith(other: $GdTransform3D, weight: number): $GdTransform3D { return new $GdTransform3D(this.basis.slerp(other.basis, weight), this.origin.lerp(other.origin, Math.fround(weight))); }",
        "  isEqualApprox(other: $GdTransform3D): boolean { return this.basis.x.isEqualApprox(other.basis.x) && this.basis.y.isEqualApprox(other.basis.y) && this.basis.z.isEqualApprox(other.basis.z) && this.origin.isEqualApprox(other.origin); }",
        "  isFinite(): boolean { return this.basis.x.isFinite() && this.basis.y.isFinite() && this.basis.z.isFinite() && this.origin.isFinite(); }",
        "  mulTransform(other: $GdTransform3D): $GdTransform3D { return new $GdTransform3D(this.basis.mulBasis(other.basis), this.xform(other.origin)); }",
        "  mulAabb(box: $GdAABB): $GdAABB {",
        "    const p = box.position;",
        "    const s = box.size;",
        "    let minX = Infinity; let minY = Infinity; let minZ = Infinity;",
        "    let maxX = -Infinity; let maxY = -Infinity; let maxZ = -Infinity;",
        "    for (let i = 0; i < 8; i += 1) {",
        "      const corner = this.xform(new GdVector3(p.x + (i & 1 ? s.x : 0), p.y + (i & 2 ? s.y : 0), p.z + (i & 4 ? s.z : 0)));",
        "      if (corner.x < minX) minX = corner.x; if (corner.x > maxX) maxX = corner.x;",
        "      if (corner.y < minY) minY = corner.y; if (corner.y > maxY) maxY = corner.y;",
        "      if (corner.z < minZ) minZ = corner.z; if (corner.z > maxZ) maxZ = corner.z;",
        "    }",
        "    return new $GdAABB(new GdVector3(minX, minY, minZ), new GdVector3(maxX - minX, maxY - minY, maxZ - minZ));",
        "  }",
        "}",
        "",
      ]
    : [];
  const projectionHelper = sets.customMathKinds.has("projection")
    ? [
        "class $GdProjection {",
        "  x: GdVector4;",
        "  y: GdVector4;",
        "  z: GdVector4;",
        "  w: GdVector4;",
        "  constructor(a?: $GdProjection | GdVector4, b?: GdVector4, c?: GdVector4, d?: GdVector4) {",
        "    if (a === undefined) {",
        "      this.x = new GdVector4(1, 0, 0, 0);",
        "      this.y = new GdVector4(0, 1, 0, 0);",
        "      this.z = new GdVector4(0, 0, 1, 0);",
        "      this.w = new GdVector4(0, 0, 0, 1);",
        "      return;",
        "    }",
        "    if (a instanceof $GdProjection) {",
        "      this.x = a.x.copy();",
        "      this.y = a.y.copy();",
        "      this.z = a.z.copy();",
        "      this.w = a.w.copy();",
        "      return;",
        "    }",
        "    if (a instanceof GdVector4 && b instanceof GdVector4 && c instanceof GdVector4 && d instanceof GdVector4) {",
        "      this.x = a.copy();",
        "      this.y = b.copy();",
        "      this.z = c.copy();",
        "      this.w = d.copy();",
        "      return;",
        "    }",
        "    this.x = new GdVector4(1, 0, 0, 0);",
        "    this.y = new GdVector4(0, 1, 0, 0);",
        "    this.z = new GdVector4(0, 0, 1, 0);",
        "    this.w = new GdVector4(0, 0, 0, 1);",
        "  }",
        "  copy(): $GdProjection { return new $GdProjection(this.x.copy(), this.y.copy(), this.z.copy(), this.w.copy()); }",
        "  equals(other: $GdProjection): boolean { return this.x.equals(other.x) && this.y.equals(other.y) && this.z.equals(other.z) && this.w.equals(other.w); }",
        "  toPrintString(): string { return \"[X: \" + this.x.toPrintString() + \", Y: \" + this.y.toPrintString() + \", Z: \" + this.z.toPrintString() + \", W: \" + this.w.toPrintString() + \"]\"; }",
        "  toKeyString(): string { return [this.x.x, this.x.y, this.x.z, this.x.w, this.y.x, this.y.y, this.y.z, this.y.w, this.z.x, this.z.y, this.z.z, this.z.w, this.w.x, this.w.y, this.w.z, this.w.w].map(String).join(\",\"); }",
        "  static fromKeyString(key: string): $GdProjection { const p = key.split(\",\").map(Number); return new $GdProjection(new GdVector4(p[0] ?? 0, p[1] ?? 0, p[2] ?? 0, p[3] ?? 0), new GdVector4(p[4] ?? 0, p[5] ?? 0, p[6] ?? 0, p[7] ?? 0), new GdVector4(p[8] ?? 0, p[9] ?? 0, p[10] ?? 0, p[11] ?? 0), new GdVector4(p[12] ?? 0, p[13] ?? 0, p[14] ?? 0, p[15] ?? 0)); }",
        "  xform(v: GdVector4): GdVector4 { return this.x.scale(v.x).add(this.y.scale(v.y)).add(this.z.scale(v.z)).add(this.w.scale(v.w)); }",
        "  mulProjection(other: $GdProjection): $GdProjection { return new $GdProjection(this.xform(other.x), this.xform(other.y), this.xform(other.z), this.xform(other.w)); }",
        "  flippedY(): $GdProjection { return new $GdProjection(this.x.copy(), this.y.negate(), this.z.copy(), this.w.copy()); }",
        "  getAspect(): number { return Math.fround(this.y.y / this.x.x); }",
        "  jitterOffseted(offset: GdVector2): $GdProjection { return new $GdProjection(this.x.copy(), this.y.copy(), this.z.copy(), new GdVector4(this.w.x + offset.x, this.w.y + offset.y, this.w.z, this.w.w)); }",
        "  getFarPlaneHalfExtents(): GdVector2 { const $d = this.w.z / (this.z.z + 1); return new GdVector2($d / this.x.x, $d / this.y.y); }",
        "  isOrthogonal(): boolean { return Math.abs(this.w.w - 1) <= 0.00001; }",
        "  getZNear(): number { if (this.isOrthogonal()) return Math.fround((this.w.z + 1) / this.z.z); return Math.fround(this.w.z / Math.fround(this.z.z - 1)); }",
        "  getZFar(): number { if (this.isOrthogonal()) return Math.fround((this.w.z - 1) / this.z.z); return Math.fround(this.w.z / Math.fround(this.z.z + 1)); }",
        "  getFov(): number { return Math.fround(2 * Math.atan(1 / this.x.x) * 180 / Math.PI); }",
        "  getViewportHalfExtents(): GdVector2 { if (this.isOrthogonal()) return new GdVector2(1 / this.x.x, 1 / this.y.y); const $n = this.getZNear(); return new GdVector2($n / this.x.x, $n / this.y.y); }",
        "  getPixelsPerMeter(forPixelWidth: number): number { const $w = Math.trunc(forPixelWidth); return Math.trunc($w / (2 * this.getViewportHalfExtents().x)); }",
        "  getLodMultiplier(): number { return Math.fround(2 / this.x.x); }",
        "  perspectiveZnearAdjusted(newZnear: number): $GdProjection { const $f = this.getZFar(); const $n = Math.fround(newZnear); const $wz = Math.fround(-2 * $f * $n / ($f - $n)); return new $GdProjection(this.x.copy(), this.y.copy(), new GdVector4(0, 0, $wz / $n + 1, -1), new GdVector4(0, 0, $wz, 0)); }",
        "  getProjectionPlane(index: number): GdPlane {",
        "    const r0 = [this.x.x, this.y.x, this.z.x, this.w.x];",
        "    const r1 = [this.x.y, this.y.y, this.z.y, this.w.y];",
        "    const r2 = [this.x.z, this.y.z, this.z.z, this.w.z];",
        "    const r3 = [this.x.w, this.y.w, this.z.w, this.w.w];",
        "    let $s: number[];",
        "    if (index === 0) $s = [-(r2[0] ?? 0) - (r3[0] ?? 0), -(r2[1] ?? 0) - (r3[1] ?? 0), -(r2[2] ?? 0) - (r3[2] ?? 0), -(r2[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 1) $s = [(r2[0] ?? 0) - (r3[0] ?? 0), (r2[1] ?? 0) - (r3[1] ?? 0), (r2[2] ?? 0) - (r3[2] ?? 0), (r2[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 2) $s = [-(r0[0] ?? 0) - (r3[0] ?? 0), -(r0[1] ?? 0) - (r3[1] ?? 0), -(r0[2] ?? 0) - (r3[2] ?? 0), -(r0[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 3) $s = [(r1[0] ?? 0) - (r3[0] ?? 0), (r1[1] ?? 0) - (r3[1] ?? 0), (r1[2] ?? 0) - (r3[2] ?? 0), (r1[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 4) $s = [(r0[0] ?? 0) - (r3[0] ?? 0), (r0[1] ?? 0) - (r3[1] ?? 0), (r0[2] ?? 0) - (r3[2] ?? 0), (r0[3] ?? 0) - (r3[3] ?? 0)];",
        "    else if (index === 5) $s = [-(r1[0] ?? 0) - (r3[0] ?? 0), -(r1[1] ?? 0) - (r3[1] ?? 0), -(r1[2] ?? 0) - (r3[2] ?? 0), -(r1[3] ?? 0) - (r3[3] ?? 0)];",
        "    else throw new RangeError(\"Projection plane index out of range\");",
        "    const $len = Math.hypot($s[0] ?? 0, $s[1] ?? 0, $s[2] ?? 0);",
        "    if ($len === 0) return new GdPlane();",
        "    return new GdPlane(new GdVector3(($s[0] ?? 0) / $len, ($s[1] ?? 0) / $len, ($s[2] ?? 0) / $len), -($s[3] ?? 0) / $len);",
        "  }",
        "  inverse(): $GdProjection {",
        "    const m: number[][] = [[this.x.x, this.y.x, this.z.x, this.w.x], [this.x.y, this.y.y, this.z.y, this.w.y], [this.x.z, this.y.z, this.z.z, this.w.z], [this.x.w, this.y.w, this.z.w, this.w.w]];",
        "    const inv: number[][] = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];",
        "    for (let col = 0; col < 4; col += 1) {",
        "      let pivot = col; let best = Math.abs(m[col]?.[col] ?? 0);",
        "      for (let row = col + 1; row < 4; row += 1) { const val = Math.abs(m[row]?.[col] ?? 0); if (val > best) { best = val; pivot = row; } }",
        "      if (best < 0.000000000001) return new $GdProjection();",
        "      if (pivot !== col) { const tm = m[col] ?? []; m[col] = m[pivot] ?? []; m[pivot] = tm; const ti = inv[col] ?? []; inv[col] = inv[pivot] ?? []; inv[pivot] = ti; }",
        "      const diag = m[col]?.[col] ?? 1; const mrow = m[col] ?? []; const irow = inv[col] ?? [];",
        "      for (let j = 0; j < 4; j += 1) { mrow[j] = (mrow[j] ?? 0) / diag; irow[j] = (irow[j] ?? 0) / diag; }",
        "      for (let row = 0; row < 4; row += 1) { if (row === col) continue; const rr = m[row] ?? []; const ir = inv[row] ?? []; const factor = rr[col] ?? 0; if (factor === 0) continue; for (let j = 0; j < 4; j += 1) { rr[j] = (rr[j] ?? 0) - factor * (mrow[j] ?? 0); ir[j] = (ir[j] ?? 0) - factor * (irow[j] ?? 0); } }",
        "    }",
        "    const $clean = (v: number): number => Math.abs(v) < 0.000000001 ? 0 : v;",
        "    const $invCol = (c: number): GdVector4 => new GdVector4($clean(inv[0]?.[c] ?? 0), $clean(inv[1]?.[c] ?? 0), $clean(inv[2]?.[c] ?? 0), $clean(inv[3]?.[c] ?? 0));",
        "    return new $GdProjection($invCol(0), $invCol(1), $invCol(2), $invCol(3));",
        "  }",
        "  static getFovy(fovx: number, aspect: number): number { return Math.fround(2 * Math.atan(Math.tan(fovx * Math.PI / 360) * aspect) * 180 / Math.PI); }",
        "  static orthogonalAspect(size: number, aspect: number, zNear: number, zFar: number): $GdProjection { return new $GdProjection(new GdVector4(2 / (size * aspect), 0, 0, 0), new GdVector4(0, 2 / size, 0, 0), new GdVector4(0, 0, -2 / (zFar - zNear), 0), new GdVector4(0, 0, -(zFar + zNear) / (zFar - zNear), 1)); }",
        "  static frustumAspect(size: number, aspect: number, offset: GdVector2, zNear: number, zFar: number, flipFov = false): $GdProjection { const $w = flipFov ? size : size * aspect; const $h = flipFov ? size / aspect : size; return $GdProjection.frustum(-$w / 2 + offset.x, $w / 2 + offset.x, -$h / 2 + offset.y, $h / 2 + offset.y, zNear, zFar); }",
        "  static fitAabb(box: $GdAABB): $GdProjection { const $s = box.size; const $c = box.getCenter(); return new $GdProjection(new GdVector4(2 / $s.x, 0, 0, 0), new GdVector4(0, 2 / $s.y, 0, 0), new GdVector4(0, 0, 2 / $s.z, 0), new GdVector4(-2 * $c.x / $s.x, -2 * $c.y / $s.y, -2 * $c.z / $s.z, 1)); }",
        "  static perspectiveHmd(fovy: number, aspect: number, zNear: number, zFar: number, flipFov: boolean, eye: number, intraocularDist: number, convergenceDist: number): $GdProjection { const $base = $GdProjection.perspective(fovy, aspect, zNear, zFar, flipFov); const $sign = eye === 1 ? 1 : eye === 2 ? -1 : 0; if ($sign === 0) return $base; const $shift = $sign * (intraocularDist * 0.5 / convergenceDist) * $base.x.x; return new $GdProjection($base.x.copy(), $base.y.copy(), new GdVector4($shift, $base.z.y, $base.z.z, $base.z.w), new GdVector4($shift * 2, $base.w.y, $base.w.z, $base.w.w)); }",
        "  static forHmd(eye: number, aspect: number, intraocularDist: number, displayWidth: number, displayToLens: number, oversample: number, zNear: number, zFar: number): $GdProjection { if (eye !== 1 && eye !== 2) return new $GdProjection(); const $sign = eye === 1 ? 1 : -1; const $x = (4 * displayToLens / displayWidth) / oversample; const $y = $x * aspect; const $zx = $sign * (intraocularDist - displayWidth * 0.5) * 2 / (displayWidth * oversample); return new $GdProjection(new GdVector4($x, 0, 0, 0), new GdVector4(0, $y, 0, 0), new GdVector4($zx, 0, -(zFar + zNear) / (zFar - zNear), -1), new GdVector4(0, 0, -2 * zFar * zNear / (zFar - zNear), 0)); }",
        "  static lightAtlasRect(rect: GdRect2): $GdProjection { const $p = rect.getPosition(); const $s = rect.getSize(); return new $GdProjection(new GdVector4($s.x, 0, 0, 0), new GdVector4(0, $s.y, 0, 0), new GdVector4(0, 0, 1, 0), new GdVector4($p.x, $p.y, 0, 1)); }",
        "  static depthCorrection(flipY: boolean): $GdProjection { return new $GdProjection(new GdVector4(1, 0, 0, 0), new GdVector4(0, flipY ? -1 : 1, 0, 0), new GdVector4(0, 0, -0.5, 0), new GdVector4(0, 0, 0.5, 1)); }",
        "  static orthogonal(left: number, right: number, bottom: number, top: number, zNear: number, zFar: number): $GdProjection { return new $GdProjection(new GdVector4(2 / (right - left), 0, 0, 0), new GdVector4(0, 2 / (top - bottom), 0, 0), new GdVector4(0, 0, -2 / (zFar - zNear), 0), new GdVector4(-(right + left) / (right - left), -(top + bottom) / (top - bottom), -(zFar + zNear) / (zFar - zNear), 1)); }",
        "  static perspective(fovy: number, aspect: number, zNear: number, zFar: number, flipFov: boolean): $GdProjection { const $y = 1 / Math.tan((fovy * Math.PI) / 360); const $x = flipFov ? $y : $y / aspect; const $yy = flipFov ? $y * aspect : $y; return new $GdProjection(new GdVector4($x, 0, 0, 0), new GdVector4(0, $yy, 0, 0), new GdVector4(0, 0, -(zFar + zNear) / (zFar - zNear), -1), new GdVector4(0, 0, -2 * zFar * zNear / (zFar - zNear), 0)); }",
        "  static frustum(left: number, right: number, bottom: number, top: number, zNear: number, zFar: number): $GdProjection { return new $GdProjection(new GdVector4(2 * zNear / (right - left), 0, 0, 0), new GdVector4(0, 2 * zNear / (top - bottom), 0, 0), new GdVector4((right + left) / (right - left), (top + bottom) / (top - bottom), -(zFar + zNear) / (zFar - zNear), -1), new GdVector4(0, 0, -2 * zFar * zNear / (zFar - zNear), 0)); }",
        "  determinant(): number {",
        "    const a00 = this.x.x; const a01 = this.y.x; const a02 = this.z.x; const a03 = this.w.x;",
        "    const a10 = this.x.y; const a11 = this.y.y; const a12 = this.z.y; const a13 = this.w.y;",
        "    const a20 = this.x.z; const a21 = this.y.z; const a22 = this.z.z; const a23 = this.w.z;",
        "    const a30 = this.x.w; const a31 = this.y.w; const a32 = this.z.w; const a33 = this.w.w;",
        "    const s0 = a00 * a11 - a01 * a10;",
        "    const s1 = a00 * a12 - a02 * a10;",
        "    const s2 = a00 * a13 - a03 * a10;",
        "    const s3 = a01 * a12 - a02 * a11;",
        "    const s4 = a01 * a13 - a03 * a11;",
        "    const s5 = a02 * a13 - a03 * a12;",
        "    const c5 = a22 * a33 - a23 * a32;",
        "    const c4 = a21 * a33 - a23 * a31;",
        "    const c3 = a21 * a32 - a22 * a31;",
        "    const c2 = a20 * a33 - a23 * a30;",
        "    const c1 = a20 * a32 - a22 * a30;",
        "    const c0 = a20 * a31 - a21 * a30;",
        "    return Math.fround(s0 * c5 - s1 * c4 + s2 * c3 + s3 * c2 - s4 * c1 + s5 * c0);",
        "  }",
        "}",
        "",
      ]
    : [];
  const variantLenHelper = sets.variantLenHelper
    ? [
        "function $variantLen(value: Variant): number {",
        "  if (value.kind === \"string\") return [...value.value].length;",
        "  if (value.kind === \"array\" || value.kind === \"dict\" || value.kind === \"packed\") return value.value.size();",
        "  throw new Error(\"len expects a String, Array, Dictionary or packed array\");",
        "}",
        "",
      ]
    : [];
  const callableHashHelper = sets.callableHashHelper
    ? [
        "const $callableHashIds = new Map<object, number>();",
        "let $callableHashNext = 1;",
        "function $callableHash(value: object | null | undefined): number {",
        "  if (value === null || value === undefined) return 0;",
        "  let $id = $callableHashIds.get(value);",
        "  if ($id === undefined) {",
        "    $id = $callableHashNext;",
        "    $callableHashNext += 1;",
        "    $callableHashIds.set(value, $id);",
        "  }",
        "  return $id;",
        "}",
        "",
      ]
    : [];
  const variantFormatHelpers = sets.variantFormatHelpers
    ? [
        "function $toVariantArray(array: GdArray): Variant[] {",
        "  const kind = array.elementKind;",
        "  const values = array.values();",
        "  if (kind === \"Variant\") return values.map((item) => item as Variant);",
        "  if (kind === \"int\") return values.map((item) => variantInt(Number(item)));",
        "  if (kind === \"float\") return values.map((item) => variantFloat(Number(item)));",
        "  if (kind === \"String\") return values.map((item) => variantString(String(item)));",
        "  if (kind === \"bool\") return values.map((item) => variantBool(Boolean(item)));",
        "  if (kind === \"null\") return values.map(() => variantNull());",
        "  throw new Error(\"Unsupported array element kind for string formatting\");",
        "}",
        "function $fmtVariantNumber(value: Variant, truncate: boolean): number {",
        "  let number: number;",
        "  if (value.kind === \"int\" || value.kind === \"float\") {",
        "    number = value.value;",
        "  } else if (value.kind === \"bool\") {",
        "    number = value.value ? 1 : 0;",
        "  } else if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    number = Number.isNaN(parsed) ? 0 : parsed;",
        "  } else {",
        "    throw new Error(\"Invalid numeric argument for format string\");",
        "  }",
        "  return truncate ? Math.trunc(number) : number;",
        "}",
        "function $formatPercent(format: string, args: readonly Variant[]): string {",
        "  let result = \"\";",
        "  let index = 0;",
        "  let argIndex = 0;",
        "  while (index < format.length) {",
        "    const char = format.charAt(index);",
        "    if (char !== \"%\") {",
        "      result += char;",
        "      index += 1;",
        "      continue;",
        "    }",
        "    if (format.charAt(index + 1) === \"%\") {",
        "      result += \"%\";",
        "      index += 2;",
        "      continue;",
        "    }",
        "    index += 1;",
        "    let left = false;",
        "    let zero = false;",
        "    let plus = false;",
        "    let space = false;",
        "    for (;;) {",
        "      const flag = format.charAt(index);",
        "      if (flag === \"-\") left = true;",
        "      else if (flag === \"0\") zero = true;",
        "      else if (flag === \"+\") plus = true;",
        "      else if (flag === \" \") space = true;",
        "      else break;",
        "      index += 1;",
        "    }",
        "    let widthText = \"\";",
        "    while (/[0-9]/.test(format.charAt(index))) {",
        "      widthText += format.charAt(index);",
        "      index += 1;",
        "    }",
        "    const width = widthText === \"\" ? 0 : Number(widthText);",
        "    let precision: number | undefined;",
        "    if (format.charAt(index) === \".\") {",
        "      index += 1;",
        "      let precisionText = \"\";",
        "      while (/[0-9]/.test(format.charAt(index))) {",
        "        precisionText += format.charAt(index);",
        "        index += 1;",
        "      }",
        "      precision = precisionText === \"\" ? 0 : Number(precisionText);",
        "    }",
        "    const conversion = format.charAt(index);",
        "    if (conversion === \"\") {",
        "      throw new Error(\"Unterminated format specifier\");",
        "    }",
        "    index += 1;",
        "    const arg = args[argIndex];",
        "    argIndex += 1;",
        "    if (arg === undefined) {",
        "      throw new Error(\"Not enough arguments for format string\");",
        "    }",
        "    const sign = plus ? \"+\" : space ? \" \" : \"\";",
        "    let text: string;",
        "    switch (conversion) {",
        "      case \"s\":",
        "        text = variantToPrint(arg);",
        "        if (precision !== undefined) text = text.slice(0, precision);",
        "        break;",
        "      case \"d\":",
        "        text = $fmtInt($fmtVariantNumber(arg, true), sign);",
        "        break;",
        "      case \"f\":",
        "        text = $fmtFloat($fmtVariantNumber(arg, false), precision ?? 6, sign);",
        "        break;",
        "      case \"x\":",
        "      case \"X\":",
        "      case \"o\": {",
        "        const radix = conversion === \"o\" ? 8 : 16;",
        "        text = $fmtRadix($fmtVariantNumber(arg, true), radix, conversion === \"X\", sign);",
        "        break;",
        "      }",
        "      case \"c\":",
        "        text = $fmtChar($fmtVariantNumber(arg, true));",
        "        break;",
        "      default:",
        "        throw new Error(\"Unsupported format conversion: \" + conversion);",
        "    }",
        "    if (width > 0) {",
        "      text = $fmtPad(text, width, zero && !left && conversion !== \"s\", left);",
        "    }",
        "    result += text;",
        "  }",
        "  if (argIndex !== args.length) {",
        "    throw new Error(\"Not all arguments converted during string formatting\");",
        "  }",
        "  return result;",
        "}",
        "",
      ]
    : [];
  const variantPackedBoxHelper = sets.variantIterHelpers || sets.variantInHelpers
    ? [
        "function $variantPackedBox(item: number | string | boolean | null | Variant | object, packedKind: string): Variant {",
        "  if (typeof item === \"number\") {",
        "    if (packedKind === \"float32\" || packedKind === \"float64\") return variantFloat(item);",
        "    return variantInt(Math.trunc(item));",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (packedKind === \"vector2\") return { kind: \"vector2\", value: item as GdVector2 };",
        "  if (packedKind === \"vector3\") return { kind: \"vector3\", value: item as GdVector3 };",
        "  if (packedKind === \"vector4\") return { kind: \"vector4\", value: item as GdVector4 };",
        "  if (packedKind === \"color\") return { kind: \"color\", value: item as GdColor };",
        "  throw new Error(\"Cannot box packed value: \" + packedKind);",
        "}",
        "",
      ]
    : [];
  const typeStringHelper = sets.typeStringHelper
    ? [
        "function $typeString(code: number): string {",
        "  const names = [\"Nil\", \"bool\", \"int\", \"float\", \"String\", \"Vector2\", \"Vector2i\", \"Rect2\", \"Rect2i\", \"Vector3\", \"Vector3i\", \"Transform2D\", \"Vector4\", \"Vector4i\", \"Plane\", \"Quaternion\", \"AABB\", \"Basis\", \"Transform3D\", \"Projection\", \"Color\", \"StringName\", \"NodePath\", \"RID\", \"Object\", \"Callable\", \"Signal\", \"Dictionary\", \"Array\", \"PackedByteArray\", \"PackedInt32Array\", \"PackedInt64Array\", \"PackedFloat32Array\", \"PackedFloat64Array\", \"PackedStringArray\", \"PackedVector2Array\", \"PackedVector3Array\", \"PackedColorArray\", \"PackedVector4Array\"];",
        "  return names[code] ?? \"<invalid type>\";",
        "}",
        "",
      ]
    : [];
  const isSameHelper = sets.isSameHelper
    ? [
        "function $isSameVariant(left: Variant, right: Variant): boolean {",
        "  if (left.kind !== right.kind) return false;",
        "  if (left.kind === \"int\" || left.kind === \"float\") {",
        "    return (left as { kind: \"int\" | \"float\"; value: number }).value === (right as { kind: \"int\" | \"float\"; value: number }).value;",
        "  }",
        "  if (left.kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (left.kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (left.kind === \"null\") return true;",
        "  if (left.kind === \"vector2\" || left.kind === \"vector2i\" || left.kind === \"vector3\" || left.kind === \"vector3i\" || left.kind === \"vector4\" || left.kind === \"vector4i\" || left.kind === \"rect2\" || left.kind === \"rect2i\" || left.kind === \"color\" || left.kind === \"plane\" || left.kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { toPrintString(): string } }).value.toPrintString() === (right as never as { readonly value: { toPrintString(): string } }).value.toPrintString();",
        "  }",
        "  if (left.kind === \"array\" || left.kind === \"dict\" || left.kind === \"packed\") {",
        "    return (left as never as { readonly value: object }).value === (right as never as { readonly value: object }).value;",
        "  }",
        "  return left === right;",
        "}",
        "",
      ]
    : [];
  const variantIterHelpers = sets.variantIterHelpers
    ? [
        "function $variantBoxIterValue(item: number | string | boolean | null | Variant | object, kind: string | undefined): Variant {",
        "  if (item === null) return variantNull();",
        "  if (typeof item === \"number\") {",
        "    if (kind === \"float\") return variantFloat(item);",
        "    if (kind === \"int\") return variantInt(item);",
        "    return Number.isInteger(item) ? variantInt(item) : variantFloat(item);",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (typeof item === \"boolean\") return variantBool(item);",
        "  if (\"kind\" in item) return item as Variant;",
        "  throw new Error(\"Cannot iterate over this Variant element\");",
        "}",
        "function $variantIterable(value: Variant): readonly Variant[] {",
        "  if (value.kind === \"int\") {",
        "    const result: Variant[] = [];",
        "    for (let index = 0; index < value.value; index += 1) result.push(variantInt(index));",
        "    return result;",
        "  }",
        "  if (value.kind === \"string\") {",
        "    const result: Variant[] = [];",
        "    for (const char of value.value) result.push(variantString(char));",
        "    return result;",
        "  }",
        "  if (value.kind === \"array\") {",
        "    const kind = value.value.elementKind;",
        "    return value.value.values().map((item) => $variantBoxIterValue(item, kind));",
        "  }",
        "  if (value.kind === \"dict\") {",
        "    return value.value.keys().map((key) => (typeof key === \"string\" ? variantString(key) : variantInt(key)));",
        "  }",
        "  if (value.kind === \"packed\") {",
        "    const packedKind = value.packedKind;",
        "    return value.value.values().map((item) => $variantPackedBox(item, packedKind));",
        "  }",
        "  throw new Error(\"Cannot iterate over Variant of kind \" + value.kind);",
        "}",
        "",
      ]
    : [];
  const variantMatchHelpers = [
    ...(sets.variantMatchArrayHelpers || sets.variantMatchDictHelpers
      ? [
          "function $variantBoxMatchValue(item: number | string | boolean | null | Variant | object, kind: string | undefined): Variant {",
          "  if (item === null) return variantNull();",
          "  if (typeof item === \"number\") {",
          "    if (kind === \"float\") return variantFloat(item);",
          "    if (kind === \"int\") return variantInt(item);",
          "    return Number.isInteger(item) ? variantInt(item) : variantFloat(item);",
          "  }",
          "  if (typeof item === \"string\") return variantString(item);",
          "  if (typeof item === \"boolean\") return variantBool(item);",
          "  if (\"kind\" in item) return item as Variant;",
          "  throw new Error(\"Cannot convert match value to Variant\");",
          "}",
        ]
      : []),
    ...(sets.variantMatchArrayHelpers
      ? [
          "function $variantArraySize(value: Variant): number {",
          "  if (value.kind !== \"array\") throw new Error(\"Expected Array\");",
          "  return value.value.size();",
          "}",
          "function $variantArrayElementAt(value: Variant, index: number): Variant {",
          "  if (value.kind !== \"array\") throw new Error(\"Expected Array\");",
          "  return $variantBoxMatchValue(value.value.get(index), value.value.elementKind);",
          "}",
        ]
      : []),
    ...(sets.variantMatchDictHelpers
      ? [
          "function $variantDictSize(value: Variant): number {",
          "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
          "  return value.value.size();",
          "}",
          "function $variantDictRawKey(key: Variant): number | string {",
          "  if (key.kind === \"string\") return key.value;",
          "  if (key.kind === \"int\" || key.kind === \"float\") return key.value;",
          "  throw new Error(\"Dictionary match key must be int or String\");",
          "}",
          "function $variantDictHas(value: Variant, key: Variant): boolean {",
          "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
          "  return value.value.has($variantDictRawKey(key));",
          "}",
          "function $variantDictGet(value: Variant, key: Variant): Variant {",
          "  if (value.kind !== \"dict\") throw new Error(\"Expected Dictionary\");",
          "  return $variantBoxMatchValue(value.value.get($variantDictRawKey(key)), value.value.valueKind);",
          "}",
        ]
      : []),
    ...(sets.variantMatchEqualsHelper
      ? [
          "function $variantMatchEquals(left: Variant, right: Variant): boolean {",
          "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
          "    return left.value === right.value;",
          "  }",
          "  if (left.kind !== right.kind) {",
          "    const leftMeta = left as never as { $scriptNull?: boolean; $variantType?: string };",
          "    const rightMeta = right as never as { $scriptNull?: boolean; $variantType?: string };",
          "    if (leftMeta.$variantType !== undefined || rightMeta.$variantType !== undefined) return false;",
          "    if ((leftMeta.$scriptNull === true && right.kind === \"null\") || (rightMeta.$scriptNull === true && left.kind === \"null\")) return true;",
          "    return false;",
          "  }",
          "  const leftKind = left.kind;",
          "  if (leftKind === \"vector2\" || leftKind === \"vector2i\" || leftKind === \"vector3\" || leftKind === \"vector3i\" || leftKind === \"vector4\" || leftKind === \"vector4i\" || leftKind === \"rect2\" || leftKind === \"rect2i\" || leftKind === \"plane\" || leftKind === \"quaternion\" || leftKind === \"color\") {",
          "    const leftValue = (left as never as { value: { equals(other: never): boolean } }).value;",
          "    const rightValue = (right as never as { value: never }).value;",
          "    return leftValue.equals(rightValue);",
          "  }",
          "  return $variantEqualsValue(left, right);",
          "}",
        ]
      : []),
    ...(sets.variantMatchArrayHelpers || sets.variantMatchDictHelpers || sets.variantMatchEqualsHelper ? [""] : []),
  ];
  const compressionHelpers = sets.compressionHelpers
    ? `
function $gdCrc32(data: readonly number[]): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i += 1) {
    crc ^= (data[i] ?? 0) & 255;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function $gdAdler32(data: readonly number[]): number {
  let a = 1;
  let b = 0;
  for (let i = 0; i < data.length; i += 1) {
    a = (a + ((data[i] ?? 0) & 255)) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}
function $gdReadU16(data: readonly number[], p: number): number {
  return ((data[p] ?? 0) | ((data[p + 1] ?? 0) << 8)) & 0xffff;
}
function $gdFastHash(data: readonly number[], ip: number): number {
  let h = $gdReadU16(data, ip);
  h ^= $gdReadU16(data, ip + 1) ^ (h >> 3);
  return h & 8191;
}
function $gdFastlz1Compress(input: readonly number[]): number[] {
  const length = input.length;
  const out: number[] = [];
  for (let i = 0; i < length + Math.floor(length * 6 / 100) + 80; i += 1) out.push(0);
  let ip = 0;
  let ipBound = length - 2;
  const ipLimit = length - 13;
  let op = 0;
  const htab: number[] = [];
  for (let i = 0; i < 8192; i += 1) htab.push(0);
  let copy = 0;
  if (length < 4) {
    if (length) {
      out[op++] = length - 1;
      ipBound += 1;
      while (ip <= ipBound) out[op++] = input[ip++] ?? 0;
      return out.slice(0, op);
    }
    return [];
  }
  copy = 2;
  out[op++] = 31;
  out[op++] = input[ip++] ?? 0;
  out[op++] = input[ip++] ?? 0;
  while (ip < ipLimit) {
    let len = 3;
    let anchor = ip;
    const hval = $gdFastHash(input, ip);
    let ref = htab[hval] ?? 0;
    htab[hval] = anchor;
    let distance = anchor - ref;
    let matched = true;
    if (distance === 0 || distance >= 8192) matched = false;
    else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
    else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
    else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
    if (!matched) {
      out[op++] = input[anchor++] ?? 0;
      ip = anchor;
      copy += 1;
      if (copy === 32) {
        copy = 0;
        out[op++] = 31;
      }
      continue;
    }
    ip = anchor + len;
    distance -= 1;
    if (distance === 0) {
      const x = input[ip - 1] ?? 0;
      while (ip < ipBound) {
        if ((input[ref++] ?? 0) !== x) break;
        ip += 1;
      }
    } else {
      let brk = false;
      for (let k = 0; k < 8; k += 1) {
        const a = input[ref++] ?? 0;
        const b = input[ip++] ?? 0;
        if (a !== b) {
          brk = true;
          break;
        }
      }
      if (!brk) {
        while (ip < ipBound) {
          const a = input[ref++] ?? 0;
          const b = input[ip++] ?? 0;
          if (a !== b) break;
        }
      }
    }
    if (copy) out[op - copy - 1] = copy - 1;
    else op -= 1;
    copy = 0;
    ip -= 3;
    len = ip - anchor;
    while (len > 262) {
      out[op++] = (7 << 5) + (distance >> 8);
      out[op++] = 253;
      out[op++] = distance & 255;
      len -= 262;
    }
    if (len < 7) {
      out[op++] = (len << 5) + (distance >> 8);
      out[op++] = distance & 255;
    } else {
      out[op++] = (7 << 5) + (distance >> 8);
      out[op++] = len - 7;
      out[op++] = distance & 255;
    }
    const h1 = $gdFastHash(input, ip);
    htab[h1] = ip++;
    const h2 = $gdFastHash(input, ip);
    htab[h2] = ip++;
    out[op++] = 31;
  }
  ipBound += 1;
  while (ip <= ipBound) {
    out[op++] = input[ip++] ?? 0;
    copy += 1;
    if (copy === 32) {
      copy = 0;
      out[op++] = 31;
    }
  }
  if (copy) out[op - copy - 1] = copy - 1;
  else op -= 1;
  return out.slice(0, op);
}
function $gdFastlz2Compress(input: readonly number[]): number[] {
  const length = input.length;
  const out: number[] = [];
  for (let i = 0; i < length + Math.floor(length * 6 / 100) + 80; i += 1) out.push(0);
  let ip = 0;
  let ipBound = length - 2;
  const ipLimit = length - 13;
  let op = 0;
  const htab: number[] = [];
  for (let i = 0; i < 8192; i += 1) htab.push(0);
  let copy = 0;
  if (length < 4) {
    if (length) {
      out[op++] = length - 1;
      ipBound += 1;
      while (ip <= ipBound) out[op++] = input[ip++] ?? 0;
      return out.slice(0, op);
    }
    return [];
  }
  copy = 2;
  out[op++] = 31;
  out[op++] = input[ip++] ?? 0;
  out[op++] = input[ip++] ?? 0;
  while (ip < ipLimit) {
    let len = 3;
    let anchor = ip;
    let distance = 0;
    let ref = 0;
    let matched = true;
    if (input[ip] === input[ip - 1] && input[ip] === input[ip + 1] && input[ip + 1] === input[ip + 2]) {
      distance = 1;
      ip += 3;
      ref = anchor - 1 + 3;
    } else {
      const hval = $gdFastHash(input, ip);
      ref = htab[hval] ?? 0;
      htab[hval] = anchor;
      distance = anchor - ref;
      if (distance === 0 || distance >= 65535 + 8191 - 1) matched = false;
      else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
      else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
      else if ((input[ref++] ?? 0) !== (input[ip++] ?? 0)) matched = false;
      if (matched && distance >= 8191) {
        if ((input[ip++] ?? 0) !== (input[ref++] ?? 0) || (input[ip++] ?? 0) !== (input[ref++] ?? 0)) matched = false;
        else len += 2;
      }
      if (!matched) {
        out[op++] = input[anchor++] ?? 0;
        ip = anchor;
        copy += 1;
        if (copy === 32) {
          copy = 0;
          out[op++] = 31;
        }
        continue;
      }
    }
    ip = anchor + len;
    distance -= 1;
    if (distance === 0) {
      const x = input[ip - 1] ?? 0;
      while (ip < ipBound) {
        if ((input[ref++] ?? 0) !== x) break;
        ip += 1;
      }
    } else {
      let brk = false;
      for (let k = 0; k < 8; k += 1) {
        const a = input[ref++] ?? 0;
        const b = input[ip++] ?? 0;
        if (a !== b) {
          brk = true;
          break;
        }
      }
      if (!brk) {
        while (ip < ipBound) {
          const a = input[ref++] ?? 0;
          const b = input[ip++] ?? 0;
          if (a !== b) break;
        }
      }
    }
    if (copy) out[op - copy - 1] = copy - 1;
    else op -= 1;
    copy = 0;
    ip -= 3;
    len = ip - anchor;
    if (distance < 8191) {
      if (len < 7) {
        out[op++] = (len << 5) + (distance >> 8);
        out[op++] = distance & 255;
      } else {
        out[op++] = (7 << 5) + (distance >> 8);
        for (len -= 7; len >= 255; len -= 255) out[op++] = 255;
        out[op++] = len;
        out[op++] = distance & 255;
      }
    } else {
      if (len < 7) {
        distance -= 8191;
        out[op++] = (len << 5) + 31;
        out[op++] = 255;
        out[op++] = distance >> 8;
        out[op++] = distance & 255;
      } else {
        distance -= 8191;
        out[op++] = (7 << 5) + 31;
        for (len -= 7; len >= 255; len -= 255) out[op++] = 255;
        out[op++] = len;
        out[op++] = 255;
        out[op++] = distance >> 8;
        out[op++] = distance & 255;
      }
    }
    const h1 = $gdFastHash(input, ip);
    htab[h1] = ip++;
    const h2 = $gdFastHash(input, ip);
    htab[h2] = ip++;
    out[op++] = 31;
  }
  ipBound += 1;
  while (ip <= ipBound) {
    out[op++] = input[ip++] ?? 0;
    copy += 1;
    if (copy === 32) {
      copy = 0;
      out[op++] = 31;
    }
  }
  if (copy) out[op - copy - 1] = copy - 1;
  else op -= 1;
  out[0] = (out[0] ?? 0) | (1 << 5);
  return out.slice(0, op);
}
function $gdFastlzDecompressRaw(input: readonly number[], maxout: number): number[] | null {
  if (input.length === 0) return null;
  const level = ((input[0] ?? 0) >> 5) + 1;
  if (level !== 1 && level !== 2) return null;
  const out: number[] = [];
  for (let i = 0; i < maxout; i += 1) out.push(0);
  let op = 0;
  let ip = 0;
  const ipLimit = input.length;
  const ipBound = ipLimit - 2;
  let ctrl = (input[ip++] ?? 0) & 31;
  for (;;) {
    if (ctrl >= 32) {
      let len = (ctrl >> 5) - 1;
      let ofs = (ctrl & 31) << 8;
      let ref = op - ofs - 1;
      if (level === 2) {
        let code = 0;
        if (len === 6) {
          do {
            if (ip > ipBound) return null;
            code = input[ip++] ?? 0;
            len += code;
          } while (code === 255);
        }
        if (ip >= ipLimit) return null;
        code = input[ip++] ?? 0;
        ref -= code;
        if (code === 255 && ofs === (31 << 8)) {
          if (ip >= ipBound) return null;
          if (ip + 1 >= ipLimit) return null;
          ofs = (input[ip++] ?? 0) << 8;
          ofs += input[ip++] ?? 0;
          ref = op - ofs - 8192;
        }
      } else {
        if (len === 6) {
          if (ip > ipBound) return null;
          len += input[ip++] ?? 0;
        }
        if (ip >= ipLimit) return null;
        ref -= input[ip++] ?? 0;
      }
      len += 3;
      if (op + len > maxout) return null;
      if (ref < 0) return null;
      for (let i = 0; i < len; i += 1) {
        const value = out[ref + i];
        if (value === undefined) return null;
        out[op++] = value;
      }
    } else {
      ctrl += 1;
      if (op + ctrl > maxout) return null;
      if (ip + ctrl > ipLimit) return null;
      for (let i = 0; i < ctrl; i += 1) out[op++] = input[ip++] ?? 0;
    }
    if (level === 1 ? ip > ipBound : ip >= ipLimit) break;
    if (ip >= ipLimit) return null;
    ctrl = input[ip++] ?? 0;
  }
  return out.slice(0, op);
}
function $gdFastlzCompress(input: readonly number[]): number[] {
  if (input.length === 0) return [];
  let data = input;
  if (input.length < 16) {
    const padded: number[] = [];
    for (let i = 0; i < input.length; i += 1) padded.push(input[i] ?? 0);
    while (padded.length < 16) padded.push(0);
    data = padded;
  }
  if (data.length < 65536) return $gdFastlz1Compress(data);
  return $gdFastlz2Compress(data);
}
function $gdFastlzDecompress(input: readonly number[], maxout: number): number[] {
  if (input.length === 0 || maxout <= 0) return [];
  if (maxout < 16) {
    const raw = $gdFastlzDecompressRaw(input, 16);
    if (raw === null) return [];
    const out = raw.slice(0, maxout);
    while (out.length < maxout) out.push(0);
    return out;
  }
  const raw = $gdFastlzDecompressRaw(input, maxout);
  return raw === null ? [] : raw;
}
function $gdReverseBits(code: number, len: number): number {
  let value = 0;
  for (let i = 0; i < len; i += 1) value = (value << 1) | ((code >> i) & 1);
  return value;
}
function $gdHuffmanBuild(lengths: readonly number[], table: number[]): void {
  for (let i = 0; i < 16; i += 1) table[i] = 0;
  for (let i = 0; i < lengths.length; i += 1) {
    const len = lengths[i] ?? 0;
    table[len] = (table[len] ?? 0) + 1;
  }
  table[0] = 0;
  const offs: number[] = [];
  let total = 0;
  for (let len = 1; len <= 15; len += 1) {
    offs[len] = total;
    total += table[len] ?? 0;
  }
  while (table.length < 16 + total) table.push(0);
  for (let sym = 0; sym < lengths.length; sym += 1) {
    const len = lengths[sym] ?? 0;
    if (len !== 0) {
      const slot = offs[len] ?? 0;
      table[16 + slot] = sym;
      offs[len] = slot + 1;
    }
  }
}
function $gdReadBits(data: readonly number[], state: number[], end: number, count: number): number {
  let pos = state[0] ?? 0;
  let bitBuf = state[1] ?? 0;
  let bitCount = state[2] ?? 0;
  while (bitCount < count) {
    if (pos >= end) {
      state[0] = pos;
      state[1] = bitBuf;
      state[2] = bitCount;
      return -1;
    }
    bitBuf |= ((data[pos++] ?? 0) & 255) << bitCount;
    bitCount += 8;
  }
  const value = bitBuf & ((1 << count) - 1);
  bitBuf >>>= count;
  bitCount -= count;
  state[0] = pos;
  state[1] = bitBuf;
  state[2] = bitCount;
  return value;
}
function $gdHuffmanDecode(data: readonly number[], state: number[], end: number, table: readonly number[]): number {
  let code = 0;
  let first = 0;
  let index = 0;
  for (let len = 1; len <= 15; len += 1) {
    const bit = $gdReadBits(data, state, end, 1);
    if (bit < 0) return -1;
    code |= bit;
    const count = table[len] ?? 0;
    if (code - count < first) {
      const sym = table[16 + index + (code - first)];
      return sym === undefined ? -1 : sym;
    }
    index += count;
    first = (first + count) << 1;
    code <<= 1;
  }
  return -1;
}
const $gdLengthBase: readonly number[] = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const $gdLengthExtra: readonly number[] = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const $gdDistBase: readonly number[] = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const $gdDistExtra: readonly number[] = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
function $gdInflateRaw(data: readonly number[], start: number, end: number): number[] | null {
  const state: number[] = [start, 0, 0];
  const fixedLiteralTable: number[] = [];
  const fixedLengths: number[] = [];
  for (let i = 0; i <= 143; i += 1) fixedLengths.push(8);
  for (let i = 144; i <= 255; i += 1) fixedLengths.push(9);
  for (let i = 256; i <= 279; i += 1) fixedLengths.push(7);
  for (let i = 280; i <= 287; i += 1) fixedLengths.push(8);
  $gdHuffmanBuild(fixedLengths, fixedLiteralTable);
  const fixedDistanceTable: number[] = [];
  const fixedDistLengths: number[] = [];
  for (let i = 0; i < 32; i += 1) fixedDistLengths.push(5);
  $gdHuffmanBuild(fixedDistLengths, fixedDistanceTable);
  const out: number[] = [];
  let finalBlock = 0;
  while (!finalBlock) {
    finalBlock = $gdReadBits(data, state, end, 1);
    if (finalBlock < 0) return null;
    const type = $gdReadBits(data, state, end, 2);
    if (type < 0) return null;
    if (type === 0) {
      state[1] = 0;
      state[2] = 0;
      let pos = state[0] ?? 0;
      if (pos + 4 > end) return null;
      const len = (data[pos] ?? 0) | ((data[pos + 1] ?? 0) << 8);
      const nlen = (data[pos + 2] ?? 0) | ((data[pos + 3] ?? 0) << 8);
      pos += 4;
      if ((len ^ 0xffff) !== nlen) return null;
      if (pos + len > end) return null;
      for (let i = 0; i < len; i += 1) out.push(data[pos++] ?? 0);
      state[0] = pos;
      continue;
    }
    if (type === 3) return null;
    let literalTable = fixedLiteralTable;
    let distanceTable = fixedDistanceTable;
    if (type === 2) {
      const hlit = $gdReadBits(data, state, end, 5);
      const hdist = $gdReadBits(data, state, end, 5);
      const hclen = $gdReadBits(data, state, end, 4);
      if (hlit < 0 || hdist < 0 || hclen < 0) return null;
      const nlit = hlit + 257;
      const ndist = hdist + 1;
      const nclen = hclen + 4;
      const order: readonly number[] = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
      const clen: number[] = [];
      for (let i = 0; i < 19; i += 1) clen.push(0);
      for (let i = 0; i < nclen; i += 1) {
        const value = $gdReadBits(data, state, end, 3);
        if (value < 0) return null;
        clen[order[i] ?? 0] = value;
      }
      const clenTable: number[] = [];
      $gdHuffmanBuild(clen, clenTable);
      const lengths: number[] = [];
      for (let i = 0; i < nlit + ndist; i += 1) lengths.push(0);
      let idx = 0;
      while (idx < nlit + ndist) {
        const sym = $gdHuffmanDecode(data, state, end, clenTable);
        if (sym < 0) return null;
        if (sym < 16) {
          lengths[idx++] = sym;
        } else if (sym === 16) {
          if (idx === 0) return null;
          const repeat = $gdReadBits(data, state, end, 2);
          if (repeat < 0) return null;
          const prev = lengths[idx - 1] ?? 0;
          for (let i = 0; i < repeat + 3; i += 1) lengths[idx++] = prev;
        } else if (sym === 17) {
          const repeat = $gdReadBits(data, state, end, 3);
          if (repeat < 0) return null;
          for (let i = 0; i < repeat + 3; i += 1) lengths[idx++] = 0;
        } else if (sym === 18) {
          const repeat = $gdReadBits(data, state, end, 7);
          if (repeat < 0) return null;
          for (let i = 0; i < repeat + 11; i += 1) lengths[idx++] = 0;
        } else {
          return null;
        }
        if (idx > nlit + ndist) return null;
      }
      literalTable = [];
      distanceTable = [];
      $gdHuffmanBuild(lengths.slice(0, nlit), literalTable);
      $gdHuffmanBuild(lengths.slice(nlit, nlit + ndist), distanceTable);
    }
    for (;;) {
      const sym = $gdHuffmanDecode(data, state, end, literalTable);
      if (sym < 0) return null;
      if (sym < 256) {
        out.push(sym);
        continue;
      }
      if (sym === 256) break;
      const lengthIndex = sym - 257;
      if (lengthIndex < 0 || lengthIndex >= 29) return null;
      const extraLen = $gdLengthExtra[lengthIndex] ?? 0;
      const extraBits = extraLen === 0 ? 0 : $gdReadBits(data, state, end, extraLen);
      if (extraBits < 0) return null;
      const copyLen = ($gdLengthBase[lengthIndex] ?? 0) + extraBits;
      const distSym = $gdHuffmanDecode(data, state, end, distanceTable);
      if (distSym < 0 || distSym >= 30) return null;
      const distExtra = $gdDistExtra[distSym] ?? 0;
      const distBits = distExtra === 0 ? 0 : $gdReadBits(data, state, end, distExtra);
      if (distBits < 0) return null;
      const distance = ($gdDistBase[distSym] ?? 0) + distBits;
      if (distance > out.length) return null;
      const copyStart = out.length - distance;
      for (let i = 0; i < copyLen; i += 1) {
        const value = out[copyStart + i];
        if (value === undefined) return null;
        out.push(value);
      }
    }
  }
  return out;
}
function $gdWriteBits(out: number[], state: number[], value: number, count: number): void {
  let cur = state[0] ?? 0;
  let n = state[1] ?? 0;
  cur |= value << n;
  n += count;
  while (n >= 8) {
    out.push(cur & 255);
    cur >>>= 8;
    n -= 8;
  }
  state[0] = cur;
  state[1] = n;
}
function $gdWriteCode(out: number[], state: number[], code: number, len: number): void {
  $gdWriteBits(out, state, $gdReverseBits(code, len), len);
}
function $gdDeflateHash(input: readonly number[], pos: number): number {
  const b0 = input[pos] ?? 0;
  const b1 = input[pos + 1] ?? 0;
  const b2 = input[pos + 2] ?? 0;
  return ((b0 * 251 + b1) * 251 + b2) & 32767;
}
function $gdEmitLiteral(out: number[], state: number[], sym: number): void {
  if (sym <= 143) $gdWriteCode(out, state, 0x30 + sym, 8);
  else $gdWriteCode(out, state, 0x190 + (sym - 144), 9);
}
function $gdDeflateFixed(input: readonly number[]): number[] {
  const out: number[] = [];
  const state: number[] = [0, 0];
  $gdWriteBits(out, state, 1, 1);
  $gdWriteBits(out, state, 1, 2);
  const n = input.length;
  let pos = 0;
  const head: number[] = [];
  for (let i = 0; i < 32768; i += 1) head.push(-1);
  const prev: number[] = [];
  for (let i = 0; i < n; i += 1) prev.push(-1);
  while (pos < n) {
    let bestLen = 0;
    let bestDist = 0;
    if (pos + 3 <= n) {
      const h = $gdDeflateHash(input, pos);
      let candidate = head[h] ?? -1;
      let steps = 0;
      while (candidate >= 0 && pos - candidate <= 32768 && steps < 64) {
        let len = 0;
        while (len < 258 && pos + len < n && input[candidate + len] === input[pos + len]) len += 1;
        if (len > bestLen) {
          bestLen = len;
          bestDist = pos - candidate;
          if (len === 258) break;
        }
        candidate = prev[candidate] ?? -1;
        steps += 1;
      }
      prev[pos] = head[h] ?? -1;
      head[h] = pos;
    }
    if (bestLen >= 3) {
      let lenIdx = 0;
      for (let i = 0; i < 29; i += 1) {
        if (bestLen >= ($gdLengthBase[i] ?? 0) && (i === 28 || bestLen < ($gdLengthBase[i + 1] ?? 0))) {
          lenIdx = i;
          break;
        }
      }
      const lenSym = 257 + lenIdx;
      if (lenSym <= 279) $gdWriteCode(out, state, lenSym - 256, 7);
      else $gdWriteCode(out, state, 0xc0 + (lenSym - 280), 8);
      const lenExtra = $gdLengthExtra[lenIdx] ?? 0;
      if (lenExtra > 0) $gdWriteBits(out, state, bestLen - ($gdLengthBase[lenIdx] ?? 0), lenExtra);
      let distIdx = 0;
      for (let i = 0; i < 30; i += 1) {
        if (bestDist >= ($gdDistBase[i] ?? 0) && (i === 29 || bestDist < ($gdDistBase[i + 1] ?? 0))) {
          distIdx = i;
          break;
        }
      }
      $gdWriteCode(out, state, distIdx, 5);
      const distExtra = $gdDistExtra[distIdx] ?? 0;
      if (distExtra > 0) $gdWriteBits(out, state, bestDist - ($gdDistBase[distIdx] ?? 0), distExtra);
      for (let i = 1; i < bestLen && pos + i + 2 < n; i += 1) {
        const p = pos + i;
        const h = $gdDeflateHash(input, p);
        prev[p] = head[h] ?? -1;
        head[h] = p;
      }
      pos += bestLen;
    } else {
      $gdEmitLiteral(out, state, input[pos] ?? 0);
      pos += 1;
    }
  }
  $gdWriteCode(out, state, 0, 7);
  if ((state[1] ?? 0) > 0) out.push((state[0] ?? 0) & 255);
  return out;
}
function $gdDeflateStored(input: readonly number[]): number[] {
  const out: number[] = [];
  const n = input.length;
  if (n === 0) {
    out.push(1, 0, 0, 255, 255);
    return out;
  }
  let pos = 0;
  while (pos < n) {
    const len = Math.min(65535, n - pos);
    const last = pos + len >= n ? 1 : 0;
    out.push(last, len & 255, (len >>> 8) & 255, (~len) & 255, ((~len) >>> 8) & 255);
    for (let i = 0; i < len; i += 1) out.push(input[pos + i] ?? 0);
    pos += len;
  }
  return out;
}
function $gdZlibWrap(input: readonly number[], deflate: readonly number[]): number[] {
  const out = [0x78, 0x9c];
  for (let i = 0; i < deflate.length; i += 1) out.push(deflate[i] ?? 0);
  const adler = $gdAdler32(input);
  out.push((adler >>> 24) & 255, (adler >>> 16) & 255, (adler >>> 8) & 255, adler & 255);
  return out;
}
function $gdGzipWrap(input: readonly number[], deflate: readonly number[]): number[] {
  const out = [31, 139, 8, 0, 0, 0, 0, 0, 0, 10];
  for (let i = 0; i < deflate.length; i += 1) out.push(deflate[i] ?? 0);
  const crc = $gdCrc32(input);
  const size = input.length >>> 0;
  out.push(crc & 255, (crc >>> 8) & 255, (crc >>> 16) & 255, (crc >>> 24) & 255);
  out.push(size & 255, (size >>> 8) & 255, (size >>> 16) & 255, (size >>> 24) & 255);
  return out;
}
function $gdZlibDecompress(input: readonly number[]): number[] {
  if (input.length < 6) return [];
  const cmf = input[0] ?? 0;
  const flg = input[1] ?? 0;
  if ((cmf & 15) !== 8 || cmf >> 4 > 7) return [];
  if (((cmf << 8) | flg) % 31 !== 0) return [];
  if ((flg & 32) !== 0) return [];
  const raw = $gdInflateRaw(input, 2, input.length - 4);
  if (raw === null) return [];
  const trailer = input.length - 4;
  const expected = ((((input[trailer] ?? 0) << 24) | ((input[trailer + 1] ?? 0) << 16) | ((input[trailer + 2] ?? 0) << 8) | (input[trailer + 3] ?? 0)) >>> 0);
  if ($gdAdler32(raw) !== expected) return [];
  return raw;
}
function $gdGzipDecompress(input: readonly number[]): number[] {
  if (input.length < 18) return [];
  if ((input[0] ?? 0) !== 31 || (input[1] ?? 0) !== 139 || (input[2] ?? 0) !== 8) return [];
  const flags = input[3] ?? 0;
  if ((flags & 224) !== 0) return [];
  let pos = 10;
  if ((flags & 4) !== 0) {
    if (pos + 2 > input.length) return [];
    const xlen = (input[pos] ?? 0) | ((input[pos + 1] ?? 0) << 8);
    pos += 2 + xlen;
  }
  if ((flags & 8) !== 0) {
    while (pos < input.length && (input[pos] ?? 0) !== 0) pos += 1;
    pos += 1;
  }
  if ((flags & 16) !== 0) {
    while (pos < input.length && (input[pos] ?? 0) !== 0) pos += 1;
    pos += 1;
  }
  if ((flags & 2) !== 0) pos += 2;
  if (pos > input.length - 8) return [];
  const raw = $gdInflateRaw(input, pos, input.length - 8);
  if (raw === null) return [];
  const trailer = input.length - 8;
  const expectedCrc = (((input[trailer] ?? 0) | ((input[trailer + 1] ?? 0) << 8) | ((input[trailer + 2] ?? 0) << 16) | ((input[trailer + 3] ?? 0) << 24)) >>> 0);
  const expectedSize = (((input[trailer + 4] ?? 0) | ((input[trailer + 5] ?? 0) << 8) | ((input[trailer + 6] ?? 0) << 16) | ((input[trailer + 7] ?? 0) << 24)) >>> 0);
  if ($gdCrc32(raw) !== expectedCrc || (raw.length >>> 0) !== expectedSize) return [];
  return raw;
}
function $gdZstdCompress(input: readonly number[]): number[] {
  if (input.length === 0) return [];
  const out = [0x28, 0xb5, 0x2f, 0xfd, 0xa0];
  const size = input.length >>> 0;
  out.push(size & 255, (size >>> 8) & 255, (size >>> 16) & 255, (size >>> 24) & 255);
  let pos = 0;
  do {
    const len = Math.min(131072, input.length - pos);
    const last = pos + len >= input.length ? 1 : 0;
    const header = last | (len << 3);
    out.push(header & 255, (header >>> 8) & 255, (header >>> 16) & 255);
    for (let i = 0; i < len; i += 1) out.push(input[pos + i] ?? 0);
    pos += len;
  } while (pos < input.length);
  return out;
}


type $GdZstdVal = any;


var $gdZstdSlc = function (v: $GdZstdVal, s?: $GdZstdVal, e?: $GdZstdVal): $GdZstdVal {
    if (Uint8Array.prototype.slice)
        return Uint8Array.prototype.slice.call(v, s, e);
    if (s == null || s < 0)
        s = 0;
    if (e == null || e > v.length)
        e = v.length;
    var n: $GdZstdVal = new Uint8Array(e - s);
    n.set(v.subarray(s, e));
    return n;
};
var $gdZstdFill = function (v: $GdZstdVal, n: number, s?: $GdZstdVal, e?: $GdZstdVal): $GdZstdVal {
    if (Uint8Array.prototype.fill)
        return Uint8Array.prototype.fill.call(v, n, s, e);
    if (s == null || s < 0)
        s = 0;
    if (e == null || e > v.length)
        e = v.length;
    for (; s < e; ++s)
        v[s] = n;
    return v;
};
var $gdZstdCpw = function (v: $GdZstdVal, t: number, s: number, e?: $GdZstdVal): $GdZstdVal {
    if (Uint8Array.prototype.copyWithin)
        return Uint8Array.prototype.copyWithin.call(v, t, s, e);
    if (s == null || s < 0)
        s = 0;
    if (e == null || e > v.length)
        e = v.length;
    while (s < e) {
        v[t++] = v[s++];
    }
};


var $gdZstdEc: $GdZstdVal = [
    'invalid zstd data',
    'window size too large (>2046MB)',
    'invalid block type',
    'FSE accuracy too high',
    'match distance too far back',
    'unexpected EOF'
];
var $gdZstdErr = function (ind: number, msg?: $GdZstdVal, nt?: $GdZstdVal): $GdZstdVal {
    var e: $GdZstdVal = new Error(msg || $gdZstdEc[ind]);
    e.code = ind;
    
    if (!nt)
        throw e;
    return e;
};
var $gdZstdRb = function (d: $GdZstdVal, b: number, n: number): number {
    var i: $GdZstdVal = 0, o = 0;
    for (; i < n; ++i)
        o |= d[b++] << (i << 3);
    return o;
};
var $gdZstdB4 = function (d: $GdZstdVal, b: number): number { return (d[b] | (d[b + 1] << 8) | (d[b + 2] << 16) | (d[b + 3] << 24)) >>> 0; };

var $gdZstdRzfh = function (dat: $GdZstdVal, w?: $GdZstdVal): $GdZstdVal {
    var n3: $GdZstdVal = dat[0] | (dat[1] << 8) | (dat[2] << 16);
    if (n3 == 0x2FB528 && dat[3] == 253) {
        var flg: $GdZstdVal = dat[4];
        var ss: $GdZstdVal = (flg >> 5) & 1, cc = (flg >> 2) & 1, df = flg & 3, fcf = flg >> 6;
        if (flg & 8)
            $gdZstdErr(0);
        var bt: $GdZstdVal = 6 - ss;
        var db: $GdZstdVal = df == 3 ? 4 : df;
        var di: $GdZstdVal = $gdZstdRb(dat, bt, db);
        bt += db;
        var fsb: $GdZstdVal = fcf ? (1 << fcf) : ss;
        var fss: $GdZstdVal = $gdZstdRb(dat, bt, fsb) + (fcf == 1 ? 256 : 0);
        var ws: $GdZstdVal = fss;
        if (!ss) {
            var wb: $GdZstdVal = 1 << (10 + (dat[5] >> 3));
            ws = wb + (wb >> 3) * (dat[5] & 7);
        }
        if (ws > 2145386496)
            $gdZstdErr(1);
        var buf: $GdZstdVal = new Uint8Array((w == 1 ? (fss || ws) : w ? 0 : ws) + 12);
        buf[0] = 1, buf[4] = 4, buf[8] = 8;
        return {
            b: bt + fsb,
            y: 0,
            l: 0,
            d: di,
            w: (w && w != 1) ? w : buf.subarray(12),
            e: ws,
            o: new Int32Array(buf.buffer, 0, 3),
            u: fss,
            c: cc,
            m: Math.min(131072, ws)
        };
    }
    else if (((n3 >> 4) | (dat[3] << 20)) == 0x184D2A5) {
        return $gdZstdB4(dat, 4) + 8;
    }
    $gdZstdErr(0);
};

var $gdZstdMsb = function (val: number): number {
    var bits: $GdZstdVal = 0;
    for (; (1 << bits) <= val; ++bits)
        ;
    return bits - 1;
};

var $gdZstdRfse = function (dat: $GdZstdVal, bt: number, mal: number): $GdZstdVal {
    var tpos: $GdZstdVal = (bt << 3) + 4;
    var al: $GdZstdVal = (dat[bt] & 15) + 5;
    if (al > mal)
        $gdZstdErr(3);
    var sz: $GdZstdVal = 1 << al;
    var probs: $GdZstdVal = sz, sym = -1, re = -1, i = -1, ht = sz;
    var buf: $GdZstdVal = new ArrayBuffer(512 + (sz << 2));
    var freq: $GdZstdVal = new Int16Array(buf, 0, 256);
    var dstate: $GdZstdVal = new Uint16Array(buf, 0, 256);
    var nstate: $GdZstdVal = new Uint16Array(buf, 512, sz);
    var bb1: $GdZstdVal = 512 + (sz << 1);
    var syms: $GdZstdVal = new Uint8Array(buf, bb1, sz);
    var nbits: $GdZstdVal = new Uint8Array(buf, bb1 + sz);
    while (sym < 255 && probs > 0) {
        var bits: $GdZstdVal = $gdZstdMsb(probs + 1);
        var cbt: $GdZstdVal = tpos >> 3;
        var msk: $GdZstdVal = (1 << (bits + 1)) - 1;
        var val: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (tpos & 7)) & msk;
        var msk1fb: $GdZstdVal = (1 << bits) - 1;
        var msv: $GdZstdVal = msk - probs - 1;
        var sval: $GdZstdVal = val & msk1fb;
        if (sval < msv)
            tpos += bits, val = sval;
        else {
            tpos += bits + 1;
            if (val > msk1fb)
                val -= msv;
        }
        freq[++sym] = --val;
        if (val == -1) {
            probs += val;
            syms[--ht] = sym;
        }
        else
            probs -= val;
        if (!val) {
            do {
                var rbt: $GdZstdVal = tpos >> 3;
                re = ((dat[rbt] | (dat[rbt + 1] << 8)) >> (tpos & 7)) & 3;
                tpos += 2;
                sym += re;
            } while (re == 3);
        }
    }
    if (sym > 255 || probs)
        $gdZstdErr(0);
    var sympos: $GdZstdVal = 0;
    var sstep: $GdZstdVal = (sz >> 1) + (sz >> 3) + 3;
    var smask: $GdZstdVal = sz - 1;
    for (var s = 0; s <= sym; ++s) {
        var sf: number = Number(freq[s] ?? 0);
        if (sf < 1) {
            dstate[s] = -Number(sf);
            continue;
        }
        for (i = 0; i < sf; ++i) {
            syms[sympos] = s;
            do {
                sympos = (sympos + sstep) & smask;
            } while (sympos >= ht);
        }
    }
    if (sympos)
        $gdZstdErr(0);
    for (i = 0; i < sz; ++i) {
        var symIndex: number = Number(syms[i] ?? 0);
        var ns: number = Number(dstate[symIndex] ?? 0);
        dstate[symIndex] = ns + 1;
        var nb: number = al - $gdZstdMsb(ns);
        nbits[i] = nb;
        nstate[i] = (ns << nb) - sz;
    }
    return [(tpos + 7) >> 3, {
            b: al,
            s: syms,
            n: nbits,
            t: nstate
        }];
};

var $gdZstdRhu = function (dat: $GdZstdVal, bt: number): $GdZstdVal {
    var i: $GdZstdVal = 0, wc = -1;
    var buf: $GdZstdVal = new Uint8Array(292), hb = dat[bt];
    var hw: $GdZstdVal = buf.subarray(0, 256);
    var rc: $GdZstdVal = buf.subarray(256, 268);
    var ri: $GdZstdVal = new Uint16Array(buf.buffer, 268);
    if (hb < 128) {
        var _a: $GdZstdVal = $gdZstdRfse(dat, bt + 1, 6), ebt = _a[0], fdt = _a[1];
        bt += hb;
        var epos: $GdZstdVal = ebt << 3;
        var lb: $GdZstdVal = dat[bt];
        if (!lb)
            $gdZstdErr(0);
        var st1: $GdZstdVal = 0, st2 = 0, btr1 = fdt.b, btr2 = btr1;
        var fpos: $GdZstdVal = (++bt << 3) - 8 + $gdZstdMsb(lb);
        for (;;) {
            fpos -= btr1;
            if (fpos < epos)
                break;
            var cbt: $GdZstdVal = fpos >> 3;
            st1 += ((dat[cbt] | (dat[cbt + 1] << 8)) >> (fpos & 7)) & ((1 << btr1) - 1);
            hw[++wc] = fdt.s[st1];
            fpos -= btr2;
            if (fpos < epos)
                break;
            cbt = fpos >> 3;
            st2 += ((dat[cbt] | (dat[cbt + 1] << 8)) >> (fpos & 7)) & ((1 << btr2) - 1);
            hw[++wc] = fdt.s[st2];
            btr1 = fdt.n[st1];
            st1 = fdt.t[st1];
            btr2 = fdt.n[st2];
            st2 = fdt.t[st2];
        }
        if (++wc > 255)
            $gdZstdErr(0);
    }
    else {
        wc = hb - 127;
        for (; i < wc; i += 2) {
            var byte: $GdZstdVal = dat[++bt];
            hw[i] = byte >> 4;
            hw[i + 1] = byte & 15;
        }
        ++bt;
    }
    var wes: $GdZstdVal = 0;
    for (i = 0; i < wc; ++i) {
        var wt: $GdZstdVal = hw[i];
        if (wt > 11)
            $gdZstdErr(0);
        wes += wt ? (1 << (wt - 1)) : 0;
    }
    var mb: $GdZstdVal = $gdZstdMsb(wes) + 1;
    var ts: $GdZstdVal = 1 << mb;
    var rem: $GdZstdVal = ts - wes;
    if (rem & (rem - 1))
        $gdZstdErr(0);
    hw[wc++] = $gdZstdMsb(rem) + 1;
    for (i = 0; i < wc; ++i) {
        var wt: $GdZstdVal = hw[i];
        var weightIndex: number = wt ? (mb + 1 - wt) : 0;
        hw[i] = weightIndex;
        rc[weightIndex] = Number(rc[weightIndex] ?? 0) + 1;
    }
    var hbuf: $GdZstdVal = new Uint8Array(ts << 1);
    var syms: $GdZstdVal = hbuf.subarray(0, ts), nb = hbuf.subarray(ts);
    ri[mb] = 0;
    for (i = mb; i > 0; --i) {
        var pv: $GdZstdVal = ri[i];
        $gdZstdFill(nb, i, pv, ri[i - 1] = pv + rc[i] * (1 << (mb - i)));
    }
    if (ri[0] != ts)
        $gdZstdErr(0);
    for (i = 0; i < wc; ++i) {
        var bits: $GdZstdVal = hw[i];
        if (bits) {
            var code: $GdZstdVal = ri[bits];
            $gdZstdFill(syms, i, code, ri[bits] = code + (1 << (mb - bits)));
        }
    }
    return [bt, {
            n: nb,
            b: mb,
            s: syms
        }];
};



var $gdZstdDllt: $GdZstdVal =  $gdZstdRfse( new Uint8Array([
    81, 16, 99, 140, 49, 198, 24, 99, 12, 33, 196, 24, 99, 102, 102, 134, 70, 146, 4
]), 0, 6)[1];

var $gdZstdDmlt: $GdZstdVal =  $gdZstdRfse( new Uint8Array([
    33, 20, 196, 24, 99, 140, 33, 132, 16, 66, 8, 33, 132, 16, 66, 8, 33, 68, 68, 68, 68, 68, 68, 68, 68, 36, 9
]), 0, 6)[1];

var $gdZstdDoct: $GdZstdVal =  $gdZstdRfse( new Uint8Array([
    32, 132, 16, 66, 102, 70, 68, 68, 68, 68, 36, 73, 2
]), 0, 5)[1];

var $gdZstdB2bl = function (b: $GdZstdVal, s: number): $GdZstdVal {
    var len: $GdZstdVal = b.length, bl = new Int32Array(len);
    for (var i = 0; i < len; ++i) {
        bl[i] = s;
        s += 1 << b[i];
    }
    return bl;
};

var $gdZstdLlb: $GdZstdVal =  new Uint8Array(( new Int32Array([
    0, 0, 0, 0, 16843009, 50528770, 134678020, 202050057, 269422093
])).buffer, 0, 36);

var $gdZstdLlbl: $GdZstdVal =  $gdZstdB2bl($gdZstdLlb, 0);

var $gdZstdMlb: $GdZstdVal =  new Uint8Array(( new Int32Array([
    0, 0, 0, 0, 0, 0, 0, 0, 16843009, 50528770, 117769220, 185207048, 252579084, 16
])).buffer, 0, 53);

var $gdZstdMlbl: $GdZstdVal =  $gdZstdB2bl($gdZstdMlb, 3);

var $gdZstdDhu = function (dat: $GdZstdVal, out: $GdZstdVal, hu: $GdZstdVal): void {
    var len: $GdZstdVal = dat.length, ss = out.length, lb = dat[len - 1], msk = (1 << hu.b) - 1, eb = -hu.b;
    if (!lb)
        $gdZstdErr(0);
    var st: $GdZstdVal = 0, btr = hu.b, pos = (len << 3) - 8 + $gdZstdMsb(lb) - btr, i = -1;
    for (; pos > eb && i < ss;) {
        var cbt: $GdZstdVal = pos >> 3;
        var val: $GdZstdVal = (dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (pos & 7);
        st = ((st << btr) | val) & msk;
        out[++i] = hu.s[st];
        pos -= (btr = hu.n[st]);
    }
    if (pos != eb || i + 1 != ss)
        $gdZstdErr(0);
};


var $gdZstdDhu4 = function (dat: $GdZstdVal, out: $GdZstdVal, hu: $GdZstdVal): void {
    var bt: $GdZstdVal = 6;
    var ss: $GdZstdVal = out.length, sz1 = (ss + 3) >> 2, sz2 = sz1 << 1, sz3 = sz1 + sz2;
    $gdZstdDhu(dat.subarray(bt, bt += dat[0] | (dat[1] << 8)), out.subarray(0, sz1), hu);
    $gdZstdDhu(dat.subarray(bt, bt += dat[2] | (dat[3] << 8)), out.subarray(sz1, sz2), hu);
    $gdZstdDhu(dat.subarray(bt, bt += dat[4] | (dat[5] << 8)), out.subarray(sz2, sz3), hu);
    $gdZstdDhu(dat.subarray(bt), out.subarray(sz3), hu);
};

var $gdZstdRzb = function (dat: $GdZstdVal, st: $GdZstdVal, out: $GdZstdVal): $GdZstdVal {
    var _a: $GdZstdVal;
    var bt: $GdZstdVal = st.b;
    var b0: $GdZstdVal = dat[bt], btype = (b0 >> 1) & 3;
    st.l = b0 & 1;
    var sz: $GdZstdVal = (b0 >> 3) | (dat[bt + 1] << 5) | (dat[bt + 2] << 13);
    var ebt: $GdZstdVal = (bt += 3) + sz;
    if (btype == 1) {
        if (bt >= dat.length)
            return;
        st.b = bt + 1;
        if (out) {
            $gdZstdFill(out, dat[bt], st.y, st.y += sz);
            return out;
        }
        return $gdZstdFill(new Uint8Array(sz), dat[bt]);
    }
    if (ebt > dat.length)
        return;
    if (btype == 0) {
        st.b = ebt;
        if (out) {
            out.set(dat.subarray(bt, ebt), st.y);
            st.y += sz;
            return out;
        }
        return $gdZstdSlc(dat, bt, ebt);
    }
    if (btype == 2) {
        var b3: $GdZstdVal = dat[bt], lbt = b3 & 3, sf = (b3 >> 2) & 3;
        var lss: $GdZstdVal = b3 >> 4, lcs = 0, s4 = 0;
        if (lbt < 2) {
            if (sf & 1)
                lss |= (dat[++bt] << 4) | ((sf & 2) && (dat[++bt] << 12));
            else
                lss = b3 >> 3;
        }
        else {
            s4 = sf;
            if (sf < 2)
                lss |= ((dat[++bt] & 63) << 4), lcs = (dat[bt] >> 6) | (dat[++bt] << 2);
            else if (sf == 2)
                lss |= (dat[++bt] << 4) | ((dat[++bt] & 3) << 12), lcs = (dat[bt] >> 2) | (dat[++bt] << 6);
            else
                lss |= (dat[++bt] << 4) | ((dat[++bt] & 63) << 12), lcs = (dat[bt] >> 6) | (dat[++bt] << 2) | (dat[++bt] << 10);
        }
        ++bt;
        var buf: $GdZstdVal = out ? out.subarray(st.y, st.y + st.m) : new Uint8Array(st.m);
        var spl: $GdZstdVal = buf.length - lss;
        if (lbt == 0)
            buf.set(dat.subarray(bt, bt += lss), spl);
        else if (lbt == 1)
            $gdZstdFill(buf, dat[bt++], spl);
        else {
            var hu: $GdZstdVal = st.h;
            if (lbt == 2) {
                var hud: $GdZstdVal = $gdZstdRhu(dat, bt);
                lcs += bt - (bt = hud[0]);
                st.h = hu = hud[1];
            }
            else if (!hu)
                $gdZstdErr(0);
            (s4 ? $gdZstdDhu4 : $gdZstdDhu)(dat.subarray(bt, bt += lcs), buf.subarray(spl), hu);
        }
        var ns: $GdZstdVal = dat[bt++];
        if (ns) {
            if (ns == 255)
                ns = (dat[bt++] | (dat[bt++] << 8)) + 0x7F00;
            else if (ns > 127)
                ns = ((ns - 128) << 8) | dat[bt++];
            var scm: $GdZstdVal = dat[bt++];
            if (scm & 3)
                $gdZstdErr(0);
            var dts: $GdZstdVal = [$gdZstdDmlt, $gdZstdDoct, $gdZstdDllt];
            for (var i = 2; i > -1; --i) {
                var md: $GdZstdVal = (scm >> ((i << 1) + 2)) & 3;
                if (md == 1) {
                    var rbuf: $GdZstdVal = new Uint8Array([0, 0, dat[bt++]]);
                    dts[i] = {
                        s: rbuf.subarray(2, 3),
                        n: rbuf.subarray(0, 1),
                        t: new Uint16Array(rbuf.buffer, 0, 1),
                        b: 0
                    };
                }
                else if (md == 2) {
                    _a = $gdZstdRfse(dat, bt, 9 - (i & 1)), bt = _a[0], dts[i] = _a[1];
                }
                else if (md == 3) {
                    if (!st.t)
                        $gdZstdErr(0);
                    dts[i] = st.t[i];
                }
            }
            var _b: $GdZstdVal = st.t = dts, mlt = _b[0], oct = _b[1], llt = _b[2];
            var lb: $GdZstdVal = dat[ebt - 1];
            if (!lb)
                $gdZstdErr(0);
            var spos: $GdZstdVal = (ebt << 3) - 8 + $gdZstdMsb(lb) - llt.b, cbt = spos >> 3, oubt = 0;
            var lst: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << llt.b) - 1);
            cbt = (spos -= oct.b) >> 3;
            var ost: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << oct.b) - 1);
            cbt = (spos -= mlt.b) >> 3;
            var mst: $GdZstdVal = ((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << mlt.b) - 1);
            for (++ns; --ns;) {
                var llc: $GdZstdVal = llt.s[lst];
                var lbtr: $GdZstdVal = llt.n[lst];
                var mlc: $GdZstdVal = mlt.s[mst];
                var mbtr: $GdZstdVal = mlt.n[mst];
                var ofc: $GdZstdVal = oct.s[ost];
                var obtr: $GdZstdVal = oct.n[ost];
                cbt = (spos -= ofc) >> 3;
                var ofp: $GdZstdVal = 1 << ofc;
                var off: $GdZstdVal = ofp + (((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16) | (dat[cbt + 3] << 24)) >>> (spos & 7)) & (ofp - 1));
                cbt = (spos -= $gdZstdMlb[mlc]) >> 3;
                var ml: $GdZstdVal = $gdZstdMlbl[mlc] + (((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (spos & 7)) & ((1 << $gdZstdMlb[mlc]) - 1));
                cbt = (spos -= $gdZstdLlb[llc]) >> 3;
                var ll: $GdZstdVal = $gdZstdLlbl[llc] + (((dat[cbt] | (dat[cbt + 1] << 8) | (dat[cbt + 2] << 16)) >> (spos & 7)) & ((1 << $gdZstdLlb[llc]) - 1));
                cbt = (spos -= lbtr) >> 3;
                lst = llt.t[lst] + (((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << lbtr) - 1));
                cbt = (spos -= mbtr) >> 3;
                mst = mlt.t[mst] + (((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << mbtr) - 1));
                cbt = (spos -= obtr) >> 3;
                ost = oct.t[ost] + (((dat[cbt] | (dat[cbt + 1] << 8)) >> (spos & 7)) & ((1 << obtr) - 1));
                if (off > 3) {
                    st.o[2] = st.o[1];
                    st.o[1] = st.o[0];
                    st.o[0] = off -= 3;
                }
                else {
                    var idx: $GdZstdVal = off - (ll != 0 ? 1 : 0);
                    if (idx) {
                        off = idx == 3 ? st.o[0] - 1 : st.o[idx];
                        if (idx > 1)
                            st.o[2] = st.o[1];
                        st.o[1] = st.o[0];
                        st.o[0] = off;
                    }
                    else
                        off = st.o[0];
                }
                for (var i = 0; i < ll; ++i) {
                    buf[oubt + i] = buf[spl + i];
                }
                oubt += ll, spl += ll;
                var stin: $GdZstdVal = oubt - off;
                if (stin < 0) {
                    var len: $GdZstdVal = -stin;
                    var bs: $GdZstdVal = st.e + stin;
                    if (len > ml)
                        len = ml;
                    for (var i = 0; i < len; ++i) {
                        buf[oubt + i] = st.w[bs + i];
                    }
                    oubt += len, ml -= len, stin = 0;
                }
                for (var i = 0; i < ml; ++i) {
                    buf[oubt + i] = buf[stin + i];
                }
                oubt += ml;
            }
            if (oubt != spl) {
                while (spl < buf.length) {
                    buf[oubt++] = buf[spl++];
                }
            }
            else
                oubt = buf.length;
            if (out)
                st.y += oubt;
            else
                buf = $gdZstdSlc(buf, 0, oubt);
        }
        else if (out) {
            st.y += lss;
            if (spl) {
                for (var i = 0; i < lss; ++i) {
                    buf[i] = buf[spl + i];
                }
            }
        }
        else if (spl)
            buf = $gdZstdSlc(buf, spl);
        st.b = ebt;
        return buf;
    }
    $gdZstdErr(2);
};

var $gdZstdCct = function (bufs: $GdZstdVal, ol: number): $GdZstdVal {
    if (bufs.length == 1)
        return bufs[0];
    var buf: $GdZstdVal = new Uint8Array(ol);
    for (var i = 0, b = 0; i < bufs.length; ++i) {
        var chk: $GdZstdVal = bufs[i];
        buf.set(chk, b);
        b += chk.length;
    }
    return buf;
};
function $gdZstdDecompressRaw(dat: $GdZstdVal, buf?: $GdZstdVal): $GdZstdVal {
    var bufs: $GdZstdVal = [], nb = +!buf;
    var bt: $GdZstdVal = 0, ol = 0;
    for (; dat.length;) {
        var st: $GdZstdVal = $gdZstdRzfh(dat, nb || buf);
        if (typeof st == 'object') {
            if (nb) {
                buf = null;
                if (st.w.length == st.u) {
                    bufs.push(buf = st.w);
                    ol += st.u;
                }
            }
            else {
                bufs.push(buf);
                st.e = 0;
            }
            for (; !st.l;) {
                var blk: $GdZstdVal = $gdZstdRzb(dat, st, buf);
                if (!blk)
                    $gdZstdErr(5);
                if (buf)
                    st.e = st.y;
                else {
                    bufs.push(blk);
                    ol += blk.length;
                    $gdZstdCpw(st.w, 0, blk.length);
                    st.w.set(blk, st.w.length - blk.length);
                }
            }
            bt = st.b + (st.c * 4);
        }
        else
            bt = st;
        dat = dat.subarray(bt);
    }
    return $gdZstdCct(bufs, ol);
}
function $gdZstdDecompress(input: readonly number[], maxout: number): number[] {
  if (input.length === 0) return [];
  const src = new Uint8Array(input.length);
  for (let i = 0; i < input.length; i += 1) src[i] = input[i] ?? 0;
  let raw: Uint8Array;
  try {
    raw = $gdZstdDecompressRaw(src);
  } catch {
    return [];
  }
  if (raw.length > maxout) return [];
  const out: number[] = [];
  for (let i = 0; i < raw.length; i += 1) out.push(raw[i] ?? 0);
  return out;
}
type $GdBrotliVal = any;
interface $GdBrotliStreamInput {
  read(buf: Uint8Array, i: number, count: number): number;
}
function $gdBrotliDecodeBase64(text: string): Uint8Array {
  const chars: $GdBrotliVal = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const lookup: number[] = [];
  for (let i: $GdBrotliVal = 0; i < 128; i += 1) lookup.push(-1);
  for (let i: $GdBrotliVal = 0; i < 64; i += 1) lookup[chars.charCodeAt(i)] = i;
  let length: $GdBrotliVal = text.length;
  while (length > 0 && text.charCodeAt(length - 1) === 61) length -= 1;
  const out: number[] = [];
  let bitBuffer: $GdBrotliVal = 0;
  let bitCount: $GdBrotliVal = 0;
  for (let i: $GdBrotliVal = 0; i < length; i += 1) {
    const value: $GdBrotliVal = lookup[text.charCodeAt(i)] ?? -1;
    if (value < 0) continue;
    bitBuffer = (bitBuffer << 6) | value;
    bitCount += 6;
    if (bitCount >= 8) {
      bitCount -= 8;
      out.push((bitBuffer >> bitCount) & 255);
    }
  }
  return new Uint8Array(out);
}
var $gdBrotliDictionary: $GdBrotliVal = (function(): $GdBrotliVal {
  var exports: $GdBrotliVal = {};
  var module: $GdBrotliVal = { exports: exports };
  exports.dictionary = $gdBrotliDecodeBase64("dGltZWRvd25saWZlbGVmdGJhY2tjb2RlZGF0YXNob3dvbmx5c2l0ZWNpdHlvcGVuanVzdGxpa2VmcmVld29ya3RleHR5ZWFyb3ZlcmJvZHlsb3ZlZm9ybWJvb2twbGF5bGl2ZWxpbmVoZWxwaG9tZXNpZGVtb3Jld29yZGxvbmd0aGVtdmlld2ZpbmRwYWdlZGF5c2Z1bGxoZWFkdGVybWVhY2hhcmVhZnJvbXRydWVtYXJrYWJsZXVwb25oaWdoZGF0ZWxhbmRuZXdzZXZlbm5leHRjYXNlYm90aHBvc3R1c2VkbWFkZWhhbmRoZXJld2hhdG5hbWVMaW5rYmxvZ3NpemViYXNlaGVsZG1ha2VtYWludXNlcicpICtob2xkZW5kc3dpdGhOZXdzcmVhZHdlcmVzaWdudGFrZWhhdmVnYW1lc2VlbmNhbGxwYXRod2VsbHBsdXNtZW51ZmlsbXBhcnRqb2ludGhpc2xpc3Rnb29kbmVlZHdheXN3ZXN0am9ic21pbmRhbHNvbG9nb3JpY2h1c2VzbGFzdHRlYW1hcm15Zm9vZGtpbmd3aWxsZWFzdHdhcmRiZXN0ZmlyZVBhZ2Vrbm93YXdheS5wbmdtb3ZldGhhbmxvYWRnaXZlc2VsZm5vdGVtdWNoZmVlZG1hbnlyb2NraWNvbm9uY2Vsb29raGlkZWRpZWRIb21lcnVsZWhvc3RhamF4aW5mb2NsdWJsYXdzbGVzc2hhbGZzb21lc3VjaHpvbmUxMDAlb25lc2NhcmVUaW1lcmFjZWJsdWVmb3Vyd2Vla2ZhY2Vob3BlZ2F2ZWhhcmRsb3N0d2hlbnBhcmtrZXB0cGFzc3NoaXByb29tSFRNTHBsYW5UeXBlZG9uZXNhdmVrZWVwZmxhZ2xpbmtzb2xkZml2ZXRvb2tyYXRldG93bmp1bXB0aHVzZGFya2NhcmRmaWxlZmVhcnN0YXlraWxsdGhhdGZhbGxhdXRvZXZlci5jb210YWxrc2hvcHZvdGVkZWVwbW9kZXJlc3R0dXJuYm9ybmJhbmRmZWxscm9zZXVybChza2lucm9sZWNvbWVhY3RzYWdlc21lZXRnb2xkLmpwZ2l0ZW12YXJ5ZmVsdHRoZW5zZW5kZHJvcFZpZXdjb3B5MS4wIjwvYT5zdG9wZWxzZWxpZXN0b3VycGFjay5naWZwYXN0Y3NzP2dyYXltZWFuJmd0O3JpZGVzaG90bGF0ZXNhaWRyb2FkdmFyIGZlZWxqb2hucmlja3BvcnRmYXN0J1VBLWRlYWQ8L2I+cG9vcmJpbGx0eXBlVS5TLndvb2RtdXN0MnB4O0luZm9yYW5rd2lkZXdhbnR3YWxsbGVhZFswXTtwYXVsd2F2ZXN1cmUkKCcjd2FpdG1hc3Nhcm1zZ29lc2dhaW5sYW5ncGFpZCEtLSBsb2NrdW5pdHJvb3R3YWxrZmlybXdpZmV4bWwic29uZ3Rlc3QyMHB4a2luZHJvd3N0b29sZm9udG1haWxzYWZlc3Rhcm1hcHNjb3JlcmFpbmZsb3diYWJ5c3BhbnNheXM0cHg7NnB4O2FydHNmb290cmVhbHdpa2loZWF0c3RlcHRyaXBvcmcvbGFrZXdlYWt0b2xkRm9ybWNhc3RmYW5zYmFua3ZlcnlydW5zanVseXRhc2sxcHg7Z29hbGdyZXdzbG93ZWRnZWlkPSJzZXRzNXB4Oy5qcz80MHB4aWYgKHNvb25zZWF0bm9uZXR1YmV6ZXJvc2VudHJlZWRmYWN0aW50b2dpZnRoYXJtMThweGNhbWVoaWxsYm9sZHpvb212b2lkZWFzeXJpbmdmaWxscGVha2luaXRjb3N0M3B4O2phY2t0YWdzYml0c3JvbGxlZGl0a25ld25lYXI8IS0tZ3Jvd0pTT05kdXR5TmFtZXNhbGV5b3UgbG90c3BhaW5qYXp6Y29sZGV5ZXNmaXNod3d3LnJpc2t0YWJzcHJldjEwcHhyaXNlMjVweEJsdWVkaW5nMzAwLGJhbGxmb3JkZWFybndpbGRib3guZmFpcmxhY2t2ZXJzcGFpcmp1bmV0ZWNoaWYoIXBpY2tldmlsJCgiI3dhcm1sb3JkZG9lc3B1bGwsMDAwaWRlYWRyYXdodWdlc3BvdGZ1bmRidXJuaHJlZmNlbGxrZXlzdGlja2hvdXJsb3NzZnVlbDEycHhzdWl0ZGVhbFJTUyJhZ2VkZ3JleUdFVCJlYXNlYWltc2dpcmxhaWRzOHB4O25hdnlncmlkdGlwcyM5OTl3YXJzbGFkeWNhcnMpOyB9cGhwP2hlbGx0YWxsd2hvbXpoOuUqLw0KIDEwMGhhbGwuCgpBN3B4O3B1c2hjaGF0MHB4O2NyZXcqLzwvaGFzaDc1cHhmbGF0cmFyZSAmJiB0ZWxsY2FtcG9udG9sYWlkbWlzc3NraXB0ZW50ZmluZW1hbGVnZXRzcGxvdDQwMCwNCg0KY29vbGZlZXQucGhwPGJyPmVyaWNtb3N0Z3VpZGJlbGxkZXNjaGFpcm1hdGhhdG9tL2ltZyYjODJsdWNrY2VudDAwMDt0aW55Z29uZWh0bWxzZWxsZHJ1Z0ZSRUVub2Rlbmljaz9pZD1sb3NlbnVsbHZhc3R3aW5kUlNTIHdlYXJyZWx5YmVlbnNhbWVkdWtlbmFzYWNhcGV3aXNoZ3VsZlQyMzpoaXRzc2xvdGdhdGVraWNrYmx1cnRoZXkxNXB4JycpOyk7Ij5tc2lld2luc2JpcmRzb3J0YmV0YXNlZWtUMTg6b3Jkc3RyZWVtYWxsNjBweGZhcm3igJlzYm95c1swXS4nKTsiUE9TVGJlYXJraWRzKTt9fW1hcnl0ZW5kKFVLKXF1YWR6aDrmLXNpei0tLS1wcm9wJyk7DWxpZnRUMTk6dmljZWFuZHlkZWJ0PlJTU3Bvb2xuZWNrYmxvd1QxNjpkb29yZXZhbFQxNzpsZXRzZmFpbG9yYWxwb2xsbm92YWNvbHNnZW5lIOKAlHNvZnRyb21ldGlsbHJvc3M8aDM+cG91cmZhZGVwaW5rPHRyPm1pbmkpfCEobWluZXpoOuhiYXJzaGVhcjAwKTttaWxrIC0tPmlyb25mcmVkZGlza3dlbnRzb2lscHV0cy9qcy9ob2x5VDIyOklTQk5UMjA6YWRhbXNlZXM8aDI+anNvbicsICdjb250VDIxOiBSU1Nsb29wYXNpYW1vb248L3A+c291bExJTkVmb3J0Y2FydFQxNDo8aDE+ODBweCEtLTw5cHg7VDA0Om1pa2U6NDZabmljZWluY2hZb3JrcmljZXpoOuQnKSk7cHVyZW1hZ2VwYXJhdG9uZWJvbmQ6MzdaX29mXyddKTswMDAsemg653Rhbmt5YXJkYm93bGJ1c2g6NTZaSmF2YTMwcHgKfH0KJUMzJTozNFpqZWZmRVhQSWNhc2h2aXNhZ29sZnNub3d6aDrpcXVlci5jc3NzaWNrbWVhdG1pbi5iaW5kZGVsbGhpcmVwaWNzcmVudDozNlpIVFRQLTIwMWZvdG93b2xmRU5EIHhib3g6NTRaQk9EWWRpY2s7Cn0KZXhpdDozNVp2YXJzYmVhdCd9KTtkaWV0OTk5O2FubmV9fTwvW2ldLkxhbmdrbcKyd2lyZXRveXNhZGRzc2VhbGFsZXg7Cgl9ZWNob25pbmUub3JnMDA1KXRvbnlqZXdzc2FuZGxlZ3Nyb29mMDAwKSAyMDB3aW5lZ2VhcmRvZ3Nib290Z2FyeWN1dHN0eWxldGVtcHRpb24ueG1sY29ja2dhbmckKCcuNTBweFBoLkRtaXNjYWxhbmxvYW5kZXNrbWlsZXJ5YW51bml4ZGlzYyk7fQpkdXN0Y2xpcCkuCgo3MHB4LTIwMERWRHM3XT48dGFwZWRlbW9pKyspd2FnZWV1cm9waGlsb3B0c2hvbGVGQVFzYXNpbi0yNlRsYWJzcGV0c1VSTCBidWxrY29vazt9DQpIRUFEWzBdKWFiYnJqdWFuKDE5OGxlc2h0d2luPC9pPnNvbnlndXlzZnVja3BpcGV8LQohMDAyKW5kb3dbMV07W107CkxvZyBzYWx0DQoJCWJhbmd0cmltYmF0aCl7DQowMHB4Cn0pO2tvOuxmZWVzYWQ+DXM6Ly8gW107dG9sbHBsdWcoKXsKew0KIC5qcycyMDBwZHVhbGJvYXQuSlBHKTsKfXF1b3QpOwoKJyk7Cg0KfQ0yMDE0MjAxNTIwMTYyMDE3MjAxODIwMTkyMDIwMjAyMTIwMjIyMDIzMjAyNDIwMjUyMDI2MjAyNzIwMjgyMDI5MjAzMDIwMzEyMDMyMjAzMzIwMzQyMDM1MjAzNjIwMzcyMDEzMjAxMjIwMTEyMDEwMjAwOTIwMDgyMDA3MjAwNjIwMDUyMDA0MjAwMzIwMDIyMDAxMjAwMDE5OTkxOTk4MTk5NzE5OTYxOTk1MTk5NDE5OTMxOTkyMTk5MTE5OTAxOTg5MTk4ODE5ODcxOTg2MTk4NTE5ODQxOTgzMTk4MjE5ODExOTgwMTk3OTE5NzgxOTc3MTk3NjE5NzUxOTc0MTk3MzE5NzIxOTcxMTk3MDE5NjkxOTY4MTk2NzE5NjYxOTY1MTk2NDE5NjMxOTYyMTk2MTE5NjAxOTU5MTk1ODE5NTcxOTU2MTk1NTE5NTQxOTUzMTk1MjE5NTExOTUwMTAwMDEwMjQxMzk0MDAwMDk5OTljb21vbcOhc2VzdGVlc3RhcGVyb3RvZG9oYWNlY2FkYWHDsW9iaWVuZMOtYWFzw612aWRhY2Fzb290cm9mb3Jvc29sb290cmFjdWFsZGlqb3NpZG9ncmFudGlwb3RlbWFkZWJlYWxnb3F1w6llc3RvbmFkYXRyZXNwb2NvY2FzYWJham90b2Rhc2lub2FndWFwdWVzdW5vc2FudGVkaWNlbHVpc2VsbGFtYXlvem9uYWFtb3JwaXNvb2JyYWNsaWNlbGxvZGlvc2hvcmFjYXNp0LfQsNC90LDQvtC80YDQsNGA0YPRgtCw0L3QtdC/0L7QvtGC0LjQt9C90L7QtNC+0YLQvtC20LXQvtC90LjRhdCd0LDQtdC10LHRi9C80YvQktGL0YHQvtCy0YvQstC+0J3QvtC+0LHQn9C+0LvQuNC90LjQoNCk0J3QtdCc0YvRgtGL0J7QvdC40LzQtNCw0JfQsNCU0LDQndGD0J7QsdGC0LXQmNC30LXQudC90YPQvNC80KLRi9GD0LbZgdmK2KPZhtmF2KfZhdi52YPZhNij2YjYsdiv2YrYp9mB2YnZh9mI2YTZhdmE2YPYp9mI2YTZh9io2LPYp9mE2KXZhtmH2YrYo9mK2YLYr9mH2YTYq9mF2KjZh9mE2YjZhNmK2KjZhNin2YrYqNmD2LTZitin2YXYo9mF2YbYqtio2YrZhNmG2K3YqNmH2YXZhdi02YjYtGZpcnN0dmlkZW9saWdodHdvcmxkbWVkaWF3aGl0ZWNsb3NlYmxhY2tyaWdodHNtYWxsYm9va3NwbGFjZW11c2ljZmllbGRvcmRlcnBvaW50dmFsdWVsZXZlbHRhYmxlYm9hcmRob3VzZWdyb3Vwd29ya3N5ZWFyc3N0YXRldG9kYXl3YXRlcnN0YXJ0c3R5bGVkZWF0aHBvd2VycGhvbmVuaWdodGVycm9yaW5wdXRhYm91dHRlcm1zdGl0bGV0b29sc2V2ZW50bG9jYWx0aW1lc2xhcmdld29yZHNnYW1lc3Nob3J0c3BhY2Vmb2N1c2NsZWFybW9kZWxibG9ja2d1aWRlcmFkaW9zaGFyZXdvbWVuYWdhaW5tb25leWltYWdlbmFtZXN5b3VuZ2xpbmVzbGF0ZXJjb2xvcmdyZWVuZnJvbnQmYW1wO3dhdGNoZm9yY2VwcmljZXJ1bGVzYmVnaW5hZnRlcnZpc2l0aXNzdWVhcmVhc2JlbG93aW5kZXh0b3RhbGhvdXJzbGFiZWxwcmludHByZXNzYnVpbHRsaW5rc3NwZWVkc3R1ZHl0cmFkZWZvdW5kc2Vuc2V1bmRlcnNob3duZm9ybXNyYW5nZWFkZGVkc3RpbGxtb3ZlZHRha2VuYWJvdmVmbGFzaGZpeGVkb2Z0ZW5vdGhlcnZpZXdzY2hlY2tsZWdhbHJpdmVyaXRlbXNxdWlja3NoYXBlaHVtYW5leGlzdGdvaW5nbW92aWV0aGlyZGJhc2ljcGVhY2VzdGFnZXdpZHRobG9naW5pZGVhc3dyb3RlcGFnZXN1c2Vyc2RyaXZlc3RvcmVicmVha3NvdXRodm9pY2VzaXRlc21vbnRod2hlcmVidWlsZHdoaWNoZWFydGhmb3J1bXRocmVlc3BvcnRwYXJ0eUNsaWNrbG93ZXJsaXZlc2NsYXNzbGF5ZXJlbnRyeXN0b3J5dXNhZ2Vzb3VuZGNvdXJ0eW91ciBiaXJ0aHBvcHVwdHlwZXNhcHBseUltYWdlYmVpbmd1cHBlcm5vdGVzZXZlcnlzaG93c21lYW5zZXh0cmFtYXRjaHRyYWNra25vd25lYXJseWJlZ2Fuc3VwZXJwYXBlcm5vcnRobGVhcm5naXZlbm5hbWVkZW5kZWRUZXJtc3BhcnRzR3JvdXBicmFuZHVzaW5nd29tYW5mYWxzZXJlYWR5YXVkaW90YWtlc3doaWxlLmNvbS9saXZlZGNhc2VzZGFpbHljaGlsZGdyZWF0anVkZ2V0aG9zZXVuaXRzbmV2ZXJicm9hZGNvYXN0Y292ZXJhcHBsZWZpbGVzY3ljbGVzY2VuZXBsYW5zY2xpY2t3cml0ZXF1ZWVucGllY2VlbWFpbGZyYW1lb2xkZXJwaG90b2xpbWl0Y2FjaGVjaXZpbHNjYWxlZW50ZXJ0aGVtZXRoZXJldG91Y2hib3VuZHJveWFsYXNrZWR3aG9sZXNpbmNlc3RvY2sgbmFtZWZhaXRoaGVhcnRlbXB0eW9mZmVyc2NvcGVvd25lZG1pZ2h0YWxidW10aGlua2Jsb29kYXJyYXltYWpvcnRydXN0Y2Fub251bmlvbmNvdW50dmFsaWRzdG9uZVN0eWxlTG9naW5oYXBweW9jY3VybGVmdDpmcmVzaHF1aXRlZmlsbXNncmFkZW5lZWRzdXJiYW5maWdodGJhc2lzaG92ZXJhdXRvO3JvdXRlLmh0bWxtaXhlZGZpbmFsWW91ciBzbGlkZXRvcGljYnJvd25hbG9uZWRyYXduc3BsaXRyZWFjaFJpZ2h0ZGF0ZXNtYXJjaHF1b3RlZ29vZHNMaW5rc2RvdWJ0YXN5bmN0aHVtYmFsbG93Y2hpZWZ5b3V0aG5vdmVsMTBweDtzZXJ2ZXVudGlsaGFuZHNDaGVja1NwYWNlcXVlcnlqYW1lc2VxdWFsdHdpY2UwLDAwMFN0YXJ0cGFuZWxzb25nc3JvdW5kZWlnaHRzaGlmdHdvcnRocG9zdHNsZWFkc3dlZWtzYXZvaWR0aGVzZW1pbGVzcGxhbmVzbWFydGFscGhhcGxhbnRtYXJrc3JhdGVzcGxheXNjbGFpbXNhbGVzdGV4dHNzdGFyc3dyb25nPC9oMz50aGluZy5vcmcvbXVsdGloZWFyZFBvd2Vyc3RhbmR0b2tlbnNvbGlkKHRoaXNicmluZ3NoaXBzc3RhZmZ0cmllZGNhbGxzZnVsbHlmYWN0c2FnZW50VGhpcyAvLy0tPmFkbWluZWd5cHRFdmVudDE1cHg7RW1haWx0cnVlImNyb3Nzc3BlbnRibG9nc2JveCI+bm90ZWRsZWF2ZWNoaW5hc2l6ZXNndWVzdDwvaDQ+cm9ib3RoZWF2eXRydWUsc2V2ZW5ncmFuZGNyaW1lc2lnbnNhd2FyZWRhbmNlcGhhc2U+PCEtLWVuX1VTJiMzOTsyMDBweF9uYW1lbGF0aW5lbmpveWFqYXguYXRpb25zbWl0aFUuUy4gaG9sZHNwZXRlcmluZGlhbmF2Ij5jaGFpbnNjb3JlY29tZXNkb2luZ3ByaW9yU2hhcmUxOTkwc3JvbWFubGlzdHNqYXBhbmZhbGxzdHJpYWxvd25lcmFncmVlPC9oMj5hYnVzZWFsZXJ0b3BlcmEiLS8vV2NhcmRzaGlsbHN0ZWFtc1Bob3RvdHJ1dGhjbGVhbi5waHA/c2FpbnRtZXRhbGxvdWlzbWVhbnRwcm9vZmJyaWVmcm93Ij5nZW5yZXRydWNrbG9va3NWYWx1ZUZyYW1lLm5ldC8tLT4KPHRyeSB7CnZhciBtYWtlc2Nvc3RzcGxhaW5hZHVsdHF1ZXN0dHJhaW5sYWJvcmhlbHBzY2F1c2VtYWdpY21vdG9ydGhlaXIyNTBweGxlYXN0c3RlcHNDb3VudGNvdWxkZ2xhc3NzaWRlc2Z1bmRzaG90ZWxhd2FyZG1vdXRobW92ZXNwYXJpc2dpdmVzZHV0Y2h0ZXhhc2ZydWl0bnVsbCx8fFtdO3RvcCI+CjwhLS1QT1NUIm9jZWFuPGJyLz5mbG9vcnNwZWFrZGVwdGggc2l6ZWJhbmtzY2F0Y2hjaGFydDIwcHg7YWxpZ25kZWFsc3dvdWxkNTBweDt1cmw9InBhcmtzbW91c2VNb3N0IC4uLjwvYW1vbmdicmFpbmJvZHkgbm9uZTtiYXNlZGNhcnJ5ZHJhZnRyZWZlcnBhZ2VfaG9tZS5tZXRlcmRlbGF5ZHJlYW1wcm92ZWpvaW50PC90cj5kcnVnczwhLS0gYXByaWxpZGVhbGFsbGVuZXhhY3Rmb3J0aGNvZGVzbG9naWNWaWV3IHNlZW1zYmxhbmtwb3J0cyAoMjAwc2F2ZWRfbGlua2dvYWxzZ3JhbnRncmVla2hvbWVzcmluZ3NyYXRlZDMwcHg7d2hvc2VwYXJzZSgpOyIgQmxvY2tsaW51eGpvbmVzcGl4ZWwnKTsiPik7aWYoLWxlZnRkYXZpZGhvcnNlRm9jdXNyYWlzZWJveGVzVHJhY2tlbWVudDwvZW0+YmFyIj4uc3JjPXRvd2VyYWx0PSJjYWJsZWhlbnJ5MjRweDtzZXR1cGl0YWx5c2hhcnBtaW5vcnRhc3Rld2FudHN0aGlzLnJlc2V0d2hlZWxnaXJscy9jc3MvMTAwJTtjbHVic3N0dWZmYmlibGV2b3RlcyAxMDAwa29yZWF9KTsNCmJhbmRzcXVldWU9IHt9OzgwcHg7Y2tpbmd7DQoJCWFoZWFkY2xvY2tpcmlzaGxpa2UgcmF0aW9zdGF0c0Zvcm0ieWFob28pWzBdO0Fib3V0ZmluZHM8L2gxPmRlYnVndGFza3NVUkwgPWNlbGxzfSkoKTsxMnB4O3ByaW1ldGVsbHN0dXJuczB4NjAwLmpwZyJzcGFpbmJlYWNodGF4ZXNtaWNyb2FuZ2VsLS0+PC9naWZ0c3N0ZXZlLWxpbmtib2R5Ln0pOwoJbW91bnQgKDE5OUZBUTwvcm9nZXJmcmFua0NsYXNzMjhweDtmZWVkczxoMT48c2NvdHR0ZXN0czIycHg7ZHJpbmspIHx8IGxld2lzc2hhbGwjMDM5OyBmb3IgbG92ZWR3YXN0ZTAwcHg7amE644JzaW1vbjxmb250cmVwbHltZWV0c3VudGVyY2hlYXB0aWdodEJyYW5kKSAhPSBkcmVzc2NsaXBzcm9vbXNvbmtleW1vYmlsbWFpbi5OYW1lIHBsYXRlZnVubnl0cmVlc2NvbS8iMS5qcGd3bW9kZXBhcmFtU1RBUlRsZWZ0IGlkZGVuLCAyMDEpOwp9CmZvcm0udmlydXNjaGFpcnRyYW5zd29yc3RQYWdlc2l0aW9ucGF0Y2g8IS0tCm8tY2FjZmlybXN0b3VycywwMDAgYXNpYW5pKyspe2Fkb2JlJylbMF1pZD0xMGJvdGg7bWVudSAuMi5taS5wbmcia2V2aW5jb2FjaENoaWxkYnJ1Y2UyLmpwZ1VSTCkrLmpwZ3xzdWl0ZXNsaWNlaGFycnkxMjAiIHN3ZWV0dHI+DQpuYW1lPWRpZWdvcGFnZSBzd2lzcy0tPgoKI2ZmZjsiPkxvZy5jb20idHJlYXRzaGVldCkgJiYgMTRweDtzbGVlcG50ZW50ZmlsZWRqYTrjg2lkPSJjTmFtZSJ3b3JzZXNob3RzLWJveC1kZWx0YQombHQ7YmVhcnM6NDhaPGRhdGEtcnVyYWw8L2E+IHNwZW5kYmFrZXJzaG9wcz0gIiI7cGhwIj5jdGlvbjEzcHg7YnJpYW5oZWxsb3NpemU9bz0lMkYgam9pbm1heWJlPGltZyBpbWciPiwgZmpzaW1nIiAiKVswXU1Ub3BCVHlwZSJuZXdseURhbnNrY3plY2h0cmFpbGtub3dzPC9oNT5mYXEiPnpoLWNuMTApOwotMSIpO3R5cGU9Ymx1ZXN0cnVseWRhdmlzLmpzJzs+DQo8IXN0ZWVsIHlvdSBoMj4NCmZvcm0gamVzdXMxMDAlIG1lbnUuDQoJDQp3YWxlc3Jpc2tzdW1lbnRkZGluZ2ItbGlrdGVhY2hnaWYiIHZlZ2FzZGFuc2tlZXN0aXNocWlwc3VvbWlzb2JyZWRlc2RlZW50cmV0b2Rvc3B1ZWRlYcOxb3Nlc3TDoXRpZW5laGFzdGFvdHJvc3BhcnRlZG9uZGVudWV2b2hhY2VyZm9ybWFtaXNtb21lam9ybXVuZG9hcXXDrWTDrWFzc8OzbG9heXVkYWZlY2hhdG9kYXN0YW50b21lbm9zZGF0b3NvdHJhc3NpdGlvbXVjaG9haG9yYWx1Z2FybWF5b3Jlc3Rvc2hvcmFzdGVuZXJhbnRlc2ZvdG9zZXN0YXNwYcOtc251ZXZhc2FsdWRmb3Jvc21lZGlvcXVpZW5tZXNlc3BvZGVyY2hpbGVzZXLDoXZlY2VzZGVjaXJqb3PDqWVzdGFydmVudGFncnVwb2hlY2hvZWxsb3N0ZW5nb2FtaWdvY29zYXNuaXZlbGdlbnRlbWlzbWFhaXJlc2p1bGlvdGVtYXNoYWNpYWZhdm9yanVuaW9saWJyZXB1bnRvYnVlbm9hdXRvcmFicmlsYnVlbmF0ZXh0b21hcnpvc2FiZXJsaXN0YWx1ZWdvY8OzbW9lbmVyb2p1ZWdvcGVyw7poYWJlcmVzdG95bnVuY2FtdWplcnZhbG9yZnVlcmFsaWJyb2d1c3RhaWd1YWx2b3Rvc2Nhc29zZ3XDrWFwdWVkb3NvbW9zYXZpc291c3RlZGRlYmVubm9jaGVidXNjYWZhbHRhZXVyb3NzZXJpZWRpY2hvY3Vyc29jbGF2ZWNhc2FzbGXDs25wbGF6b2xhcmdvb2JyYXN2aXN0YWFwb3lvanVudG90cmF0YXZpc3RvY3JlYXJjYW1wb2hlbW9zY2luY29jYXJnb3Bpc29zb3JkZW5oYWNlbsOhcmVhZGlzY29wZWRyb2NlcmNhcHVlZGFwYXBlbG1lbm9yw7p0aWxjbGFyb2pvcmdlY2FsbGVwb25lcnRhcmRlbmFkaWVtYXJjYXNpZ3VlZWxsYXNzaWdsb2NvY2hlbW90b3NtYWRyZWNsYXNlcmVzdG9uacOxb3F1ZWRhcGFzYXJiYW5jb2hpam9zdmlhamVwYWJsb8Opc3RldmllbmVyZWlub2RlamFyZm9uZG9jYW5hbG5vcnRlbGV0cmFjYXVzYXRvbWFybWFub3NsdW5lc2F1dG9zdmlsbGF2ZW5kb3Blc2FydGlwb3N0ZW5nYW1hcmNvbGxldmFwYWRyZXVuaWRvdmFtb3N6b25hc2FtYm9zYmFuZGFtYXJpYWFidXNvbXVjaGFzdWJpcnJpb2phdml2aXJncmFkb2NoaWNhYWxsw61qb3ZlbmRpY2hhZXN0YW50YWxlc3NhbGlyc3VlbG9wZXNvc2ZpbmVzbGxhbWFidXNjb8Opc3RhbGxlZ2FuZWdyb3BsYXphaHVtb3JwYWdhcmp1bnRhZG9ibGVpc2xhc2JvbHNhYmHDsW9oYWJsYWx1Y2hhw4FyZWFkaWNlbmp1Z2Fybm90YXN2YWxsZWFsbMOhY2FyZ2Fkb2xvcmFiYWpvZXN0w6lndXN0b21lbnRlbWFyaW9maXJtYWNvc3RvZmljaGFwbGF0YWhvZ2FyYXJ0ZXNsZXllc2FxdWVsbXVzZW9iYXNlc3BvY29zbWl0YWRjaWVsb2NoaWNvbWllZG9nYW5hcnNhbnRvZXRhcGFkZWJlc3BsYXlhcmVkZXNzaWV0ZWNvcnRlY29yZWFkdWRhc2Rlc2Vvdmllam9kZXNlYWFndWFzJnF1b3Q7ZG9tYWluY29tbW9uc3RhdHVzZXZlbnRzbWFzdGVyc3lzdGVtYWN0aW9uYmFubmVycmVtb3Zlc2Nyb2xsdXBkYXRlZ2xvYmFsbWVkaXVtZmlsdGVybnVtYmVyY2hhbmdlcmVzdWx0cHVibGljc2NyZWVuY2hvb3Nlbm9ybWFsdHJhdmVsaXNzdWVzc291cmNldGFyZ2V0c3ByaW5nbW9kdWxlbW9iaWxlc3dpdGNocGhvdG9zYm9yZGVycmVnaW9uaXRzZWxmc29jaWFsYWN0aXZlY29sdW1ucmVjb3JkZm9sbG93dGl0bGU+ZWl0aGVybGVuZ3RoZmFtaWx5ZnJpZW5kbGF5b3V0YXV0aG9yY3JlYXRlcmV2aWV3c3VtbWVyc2VydmVycGxheWVkcGxheWVyZXhwYW5kcG9saWN5Zm9ybWF0ZG91YmxlcG9pbnRzc2VyaWVzcGVyc29ubGl2aW5nZGVzaWdubW9udGhzZm9yY2VzdW5pcXVld2VpZ2h0cGVvcGxlZW5lcmd5bmF0dXJlc2VhcmNoZmlndXJlaGF2aW5nY3VzdG9tb2Zmc2V0bGV0dGVyd2luZG93c3VibWl0cmVuZGVyZ3JvdXBzdXBsb2FkaGVhbHRobWV0aG9kdmlkZW9zc2Nob29sZnV0dXJlc2hhZG93ZGViYXRldmFsdWVzT2JqZWN0b3RoZXJzcmlnaHRzbGVhZ3VlY2hyb21lc2ltcGxlbm90aWNlc2hhcmVkZW5kaW5nc2Vhc29ucmVwb3J0b25saW5lc3F1YXJlYnV0dG9uaW1hZ2VzZW5hYmxlbW92aW5nbGF0ZXN0d2ludGVyRnJhbmNlcGVyaW9kc3Ryb25ncmVwZWF0TG9uZG9uZGV0YWlsZm9ybWVkZGVtYW5kc2VjdXJlcGFzc2VkdG9nZ2xlcGxhY2VzZGV2aWNlc3RhdGljY2l0aWVzc3RyZWFteWVsbG93YXR0YWNrc3RyZWV0ZmxpZ2h0aGlkZGVuaW5mbyI+b3BlbmVkdXNlZnVsdmFsbGV5Y2F1c2VzbGVhZGVyc2VjcmV0c2Vjb25kZGFtYWdlc3BvcnRzZXhjZXB0cmF0aW5nc2lnbmVkdGhpbmdzZWZmZWN0ZmllbGRzc3RhdGVzb2ZmaWNldmlzdWFsZWRpdG9ydm9sdW1lUmVwb3J0bXVzZXVtbW92aWVzcGFyZW50YWNjZXNzbW9zdGx5bW90aGVyIiBpZD0ibWFya2V0Z3JvdW5kY2hhbmNlc3VydmV5YmVmb3Jlc3ltYm9sbW9tZW50c3BlZWNobW90aW9uaW5zaWRlbWF0dGVyQ2VudGVyb2JqZWN0ZXhpc3RzbWlkZGxlRXVyb3BlZ3Jvd3RobGVnYWN5bWFubmVyZW5vdWdoY2FyZWVyYW5zd2Vyb3JpZ2lucG9ydGFsY2xpZW50c2VsZWN0cmFuZG9tY2xvc2VkdG9waWNzY29taW5nZmF0aGVyb3B0aW9uc2ltcGx5cmFpc2VkZXNjYXBlY2hvc2VuY2h1cmNoZGVmaW5lcmVhc29uY29ybmVyb3V0cHV0bWVtb3J5aWZyYW1lcG9saWNlbW9kZWxzTnVtYmVyZHVyaW5nb2ZmZXJzc3R5bGVza2lsbGVkbGlzdGVkY2FsbGVkc2lsdmVybWFyZ2luZGVsZXRlYmV0dGVyYnJvd3NlbGltaXRzR2xvYmFsc2luZ2xld2lkZ2V0Y2VudGVyYnVkZ2V0bm93cmFwY3JlZGl0Y2xhaW1zZW5naW5lc2FmZXR5Y2hvaWNlc3Bpcml0LXN0eWxlc3ByZWFkbWFraW5nbmVlZGVkcnVzc2lhcGxlYXNlZXh0ZW50U2NyaXB0YnJva2VuYWxsb3dzY2hhcmdlZGl2aWRlZmFjdG9ybWVtYmVyLWJhc2VkdGhlb3J5Y29uZmlnYXJvdW5kd29ya2VkaGVscGVkQ2h1cmNoaW1wYWN0c2hvdWxkYWx3YXlzbG9nbyIgYm90dG9tbGlzdCI+KXt2YXIgcHJlZml4b3JhbmdlSGVhZGVyLnB1c2goY291cGxlZ2FyZGVuYnJpZGdlbGF1bmNoUmV2aWV3dGFraW5ndmlzaW9ubGl0dGxlZGF0aW5nQnV0dG9uYmVhdXR5dGhlbWVzZm9yZ290U2VhcmNoYW5jaG9yYWxtb3N0bG9hZGVkQ2hhbmdlcmV0dXJuc3RyaW5ncmVsb2FkTW9iaWxlaW5jb21lc3VwcGx5U291cmNlb3JkZXJzdmlld2VkJm5ic3A7Y291cnNlQWJvdXQgaXNsYW5kPGh0bWwgY29va2llbmFtZT0iYW1hem9ubW9kZXJuYWR2aWNlaW48L2E+OiBUaGUgZGlhbG9naG91c2VzQkVHSU4gTWV4aWNvc3RhcnRzY2VudHJlaGVpZ2h0YWRkaW5nSXNsYW5kYXNzZXRzRW1waXJlU2Nob29sZWZmb3J0ZGlyZWN0bmVhcmx5bWFudWFsU2VsZWN0LgoKT25lam9pbmVkbWVudSI+UGhpbGlwYXdhcmRzaGFuZGxlaW1wb3J0T2ZmaWNlcmVnYXJkc2tpbGxzbmF0aW9uU3BvcnRzZGVncmVld2Vla2x5IChlLmcuYmVoaW5kZG9jdG9ybG9nZ2VkdW5pdGVkPC9iPjwvYmVnaW5zcGxhbnRzYXNzaXN0YXJ0aXN0aXNzdWVkMzAwcHh8Y2FuYWRhYWdlbmN5c2NoZW1lcmVtYWluQnJhemlsc2FtcGxlbG9nbyI+YmV5b25kLXNjYWxlYWNjZXB0c2VydmVkbWFyaW5lRm9vdGVyY2FtZXJhPC9oMT4KX2Zvcm0ibGVhdmVzc3RyZXNzIiAvPg0KLmdpZiIgb25sb2FkbG9hZGVyT3hmb3Jkc2lzdGVyc3Vydml2bGlzdGVuZmVtYWxlRGVzaWduc2l6ZT0iYXBwZWFsdGV4dCI+bGV2ZWxzdGhhbmtzaGlnaGVyZm9yY2VkYW5pbWFsYW55b25lQWZyaWNhYWdyZWVkcmVjZW50UGVvcGxlPGJyIC8+d29uZGVycHJpY2VzdHVybmVkfHwge307bWFpbiI+aW5saW5lc3VuZGF5d3JhcCI+ZmFpbGVkY2Vuc3VzbWludXRlYmVhY29ucXVvdGVzMTUwcHh8ZXN0YXRlcmVtb3RlZW1haWwibGlua2VkcmlnaHQ7c2lnbmFsZm9ybWFsMS5odG1sc2lnbnVwcHJpbmNlZmxvYXQ6LnBuZyIgZm9ydW0uQWNjZXNzcGFwZXJzc291bmRzZXh0ZW5kSGVpZ2h0c2xpZGVyVVRGLTgiJmFtcDsgQmVmb3JlLiBXaXRoc3R1ZGlvb3duZXJzbWFuYWdlcHJvZml0alF1ZXJ5YW5udWFscGFyYW1zYm91Z2h0ZmFtb3VzZ29vZ2xlbG9uZ2VyaSsrKSB7aXNyYWVsc2F5aW5nZGVjaWRlaG9tZSI+aGVhZGVyZW5zdXJlYnJhbmNocGllY2VzYmxvY2s7c3RhdGVkdG9wIj48cmFjaW5ncmVzaXplLS0mZ3Q7cGFjaXR5c2V4dWFsYnVyZWF1LmpwZyIgMTAsMDAwb2J0YWludGl0bGVzYW1vdW50LCBJbmMuY29tZWR5bWVudSIgbHlyaWNzdG9kYXkuaW5kZWVkY291bnR5X2xvZ28uRmFtaWx5bG9va2VkTWFya2V0bHNlIGlmUGxheWVydHVya2V5KTt2YXIgZm9yZXN0Z2l2aW5nZXJyb3JzRG9tYWlufWVsc2V7aW5zZXJ0QmxvZzwvZm9vdGVybG9naW4uZmFzdGVyYWdlbnRzPGJvZHkgMTBweCAwcHJhZ21hZnJpZGF5anVuaW9yZG9sbGFycGxhY2VkY292ZXJzcGx1Z2luNSwwMDAgcGFnZSI+Ym9zdG9uLnRlc3QoYXZhdGFydGVzdGVkX2NvdW50Zm9ydW1zc2NoZW1haW5kZXgsZmlsbGVkc2hhcmVzcmVhZGVyYWxlcnQoYXBwZWFyU3VibWl0bGluZSI+Ym9keSI+CiogVGhlVGhvdWdoc2VlaW5namVyc2V5TmV3czwvdmVyaWZ5ZXhwZXJ0aW5qdXJ5d2lkdGg9Q29va2llU1RBUlQgYWNyb3NzX2ltYWdldGhyZWFkbmF0aXZlcG9ja2V0Ym94Ij4KU3lzdGVtIERhdmlkY2FuY2VydGFibGVzcHJvdmVkQXByaWwgcmVhbGx5ZHJpdmVyaXRlbSI+bW9yZSI+Ym9hcmRzY29sb3JzY2FtcHVzZmlyc3QgfHwgW107bWVkaWEuZ3VpdGFyZmluaXNod2lkdGg6c2hvd2VkT3RoZXIgLnBocCIgYXNzdW1lbGF5ZXJzd2lsc29uc3RvcmVzcmVsaWVmc3dlZGVuQ3VzdG9tZWFzaWx5IHlvdXIgU3RyaW5nCgpXaGlsdGF5bG9yY2xlYXI6cmVzb3J0ZnJlbmNodGhvdWdoIikgKyAiPGJvZHk+YnV5aW5nYnJhbmRzTWVtYmVybmFtZSI+b3BwaW5nc2VjdG9yNXB4OyI+dnNwYWNlcG9zdGVybWFqb3IgY29mZmVlbWFydGlubWF0dXJlaGFwcGVuPC9uYXY+a2Fuc2FzbGluayI+SW1hZ2VzPWZhbHNld2hpbGUgaHNwYWNlMCZhbXA7IAoKSW4gIHBvd2VyUG9sc2tpLWNvbG9yam9yZGFuQm90dG9tU3RhcnQgLWNvdW50Mi5odG1sbmV3cyI+MDEuanBnT25saW5lLXJpZ2h0bWlsbGVyc2VuaW9ySVNCTiAwMCwwMDAgZ3VpZGVzdmFsdWUpZWN0aW9ucmVwYWlyLnhtbCIgIHJpZ2h0cy5odG1sLWJsb2NrcmVnRXhwOmhvdmVyd2l0aGludmlyZ2lucGhvbmVzPC90cj4NdXNpbmcgCgl2YXIgPicpOwoJPC90ZD4KPC90cj4KYmFoYXNhYnJhc2lsZ2FsZWdvbWFneWFycG9sc2tpc3Jwc2tp2LHYr9mI5Lit5paH566A5L2T57mB6auU5L+h5oGv5Lit5Zu95oiR5Lus5LiA5Liq5YWs5Y+4566h55CG6K665Z2b5Y+v5Lul5pyN5Yqh5pe26Ze05Liq5Lq65Lqn5ZOB6Ieq5bex5LyB5Lia5p+l55yL5bel5L2c6IGU57O75rKh5pyJ572R56uZ5omA5pyJ6K+E6K665Lit5b+D5paH56ug55So5oi36aaW6aG15L2c6ICF5oqA5pyv6Zeu6aKY55u45YWz5LiL6L295pCc57Si5L2/55So6L2v5Lu25Zyo57q/5Li76aKY6LWE5paZ6KeG6aKR5Zue5aSN5rOo5YaM572R57uc5pS26JeP5YaF5a655o6o6I2Q5biC5Zy65raI5oGv56m66Ze05Y+R5biD5LuA5LmI5aW95Y+L55Sf5rS75Zu+54mH5Y+R5bGV5aaC5p6c5omL5py65paw6Ze75pyA5paw5pa55byP5YyX5Lqs5o+Q5L6b5YWz5LqO5pu05aSa6L+Z5Liq57O757uf55+l6YGT5ri45oiP5bm/5ZGK5YW25LuW5Y+R6KGo5a6J5YWo56ys5LiA5Lya5ZGY6L+b6KGM54K55Ye754mI5p2D55S15a2Q5LiW55WM6K6+6K6h5YWN6LS55pWZ6IKy5Yqg5YWl5rS75Yqo5LuW5Lus5ZWG5ZOB5Y2a5a6i546w5Zyo5LiK5rW35aaC5L2V5bey57uP55WZ6KiA6K+m57uG56S+5Yy655m75b2V5pys56uZ6ZyA6KaB5Lu35qC85pSv5oyB5Zu96ZmF6ZO+5o6l5Zu95a625bu66K6+5pyL5Y+L6ZiF6K+75rOV5b6L5L2N572u57uP5rWO6YCJ5oup6L+Z5qC35b2T5YmN5YiG57G75o6S6KGM5Zug5Li65Lqk5piT5pyA5ZCO6Z+z5LmQ5LiN6IO96YCa6L+H6KGM5Lia56eR5oqA5Y+v6IO96K6+5aSH5ZCI5L2c5aSn5a6256S+5Lya56CU56m25LiT5Lia5YWo6YOo6aG555uu6L+Z6YeM6L+Y5piv5byA5aeL5oOF5Ya155S16ISR5paH5Lu25ZOB54mM5biu5Yqp5paH5YyW6LWE5rqQ5aSn5a2m5a2m5Lmg5Zyw5Z2A5rWP6KeI5oqV6LWE5bel56iL6KaB5rGC5oCO5LmI5pe25YCZ5Yqf6IO95Li76KaB55uu5YmN6LWE6K6v5Z+O5biC5pa55rOV55S15b2x5oub6IGY5aOw5piO5Lu75L2V5YGl5bq35pWw5o2u576O5Zu95rG96L2m5LuL57uN5L2G5piv5Lqk5rWB55Sf5Lqn5omA5Lul55S16K+d5pi+56S65LiA5Lqb5Y2V5L2N5Lq65ZGY5YiG5p6Q5Zyw5Zu+5peF5ri45bel5YW35a2m55Sf57O75YiX572R5Y+L5biW5a2Q5a+G56CB6aKR6YGT5o6n5Yi25Zyw5Yy65Z+65pys5YWo5Zu9572R5LiK6YeN6KaB56ys5LqM5Zac5qyi6L+b5YWl5Y+L5oOF6L+Z5Lqb6ICD6K+V5Y+R546w5Z+56K6t5Lul5LiK5pS/5bqc5oiQ5Li6546v5aKD6aaZ5riv5ZCM5pe25aix5LmQ5Y+R6YCB5LiA5a6a5byA5Y+R5L2c5ZOB5qCH5YeG5qyi6L+O6Kej5Yaz5Zyw5pa55LiA5LiL5Lul5Y+K6LSj5Lu75oiW6ICF5a6i5oi35Luj6KGo56ev5YiG5aWz5Lq65pWw56CB6ZSA5ZSu5Ye6546w56a757q/5bqU55So5YiX6KGo5LiN5ZCM57yW6L6R57uf6K6h5p+l6K+i5LiN6KaB5pyJ5YWz5py65p6E5b6I5aSa5pKt5pS+57uE57uH5pS/562W55u05o6l6IO95Yqb5p2l5rqQ5pmC6ZaT55yL5Yiw54Ot6Zeo5YWz6ZSu5LiT5Yy66Z2e5bi46Iux6K+t55m+5bqm5biM5pyb576O5aWz5q+U6L6D55+l6K+G6KeE5a6a5bu66K6u6YOo6Zeo5oSP6KeB57K+5b2p5pel5pys5o+Q6auY5Y+R6KiA5pa56Z2i5Z+66YeR5aSE55CG5p2D6ZmQ5b2x54mH6ZO26KGM6L+Y5pyJ5YiG5Lqr54mp5ZOB57uP6JCl5re75Yqg5LiT5a626L+Z56eN6K+d6aKY6LW35p2l5Lia5Yqh5YWs5ZGK6K6w5b2V566A5LuL6LSo6YeP55S35Lq65b2x5ZON5byV55So5oql5ZGK6YOo5YiG5b+r6YCf5ZKo6K+i5pe25bCa5rOo5oSP55Sz6K+35a2m5qCh5bqU6K+l5Y6G5Y+y5Y+q5piv6L+U5Zue6LSt5Lmw5ZCN56ew5Li65LqG5oiQ5Yqf6K+05piO5L6b5bqU5a2p5a2Q5LiT6aKY56iL5bqP5LiA6Iis5pyD5ZOh5Y+q5pyJ5YW25a6D5L+d5oqk6ICM5LiU5LuK5aSp56qX5Y+j5Yqo5oCB54q25oCB54m55Yir6K6k5Li65b+F6aG75pu05paw5bCP6K+05oiR5YCR5L2c5Li65aqS5L2T5YyF5ous6YKj5LmI5LiA5qC35Zu95YaF5piv5ZCm5qC55o2u55S16KeG5a2m6Zmi5YW35pyJ6L+H56iL55Sx5LqO5Lq65omN5Ye65p2l5LiN6L+H5q2j5Zyo5piO5pif5pWF5LqL5YWz57O75qCH6aKY5ZWG5Yqh6L6T5YWl5LiA55u05Z+656GA5pWZ5a2m5LqG6Kej5bu6562R57uT5p6c5YWo55CD6YCa55+l6K6h5YiS5a+55LqO6Im65pyv55u45YaM5Y+R55Sf55yf55qE5bu656uL562J57qn57G75Z6L57uP6aqM5a6e546w5Yi25L2c5p2l6Ieq5qCH562+5Lul5LiL5Y6f5Yib5peg5rOV5YW25Lit5YCL5Lq65LiA5YiH5oyH5Y2X5YWz6Zet6ZuG5Zui56ys5LiJ5YWz5rOo5Zug5q2k54Wn54mH5rex5Zyz5ZWG5Lia5bm/5bee5pel5pyf6auY57qn5pyA6L+R57u85ZCI6KGo56S65LiT6L6R6KGM5Li65Lqk6YCa6K+E5Lu36KeJ5b6X57K+5Y2O5a625bqt5a6M5oiQ5oSf6KeJ5a6J6KOF5b6X5Yiw6YKu5Lu25Yi25bqm6aOf5ZOB6Jm954S26L2s6L295oql5Lu36K6w6ICF5pa55qGI6KGM5pS/5Lq65rCR55So5ZOB5Lic6KW/5o+Q5Ye66YWS5bqX54S25ZCO5LuY5qy+54Ot54K55Lul5YmN5a6M5YWo5Y+R5biW6K6+572u6aKG5a+85bel5Lia5Yy76Zmi55yL55yL57uP5YW45Y6f5Zug5bmz5Y+w5ZCE56eN5aKe5Yqg5p2Q5paZ5paw5aKe5LmL5ZCO6IGM5Lia5pWI5p6c5LuK5bm06K665paH5oiR5Zu95ZGK6K+J54mI5Li75L+u5pS55Y+C5LiO5omT5Y2w5b+r5LmQ5py65qKw6KeC54K55a2Y5Zyo57K+56We6I635b6X5Yip55So57un57ut5L2g5Lus6L+Z5LmI5qih5byP6K+t6KiA6IO95aSf6ZuF6JmO5pON5L2c6aOO5qC85LiA6LW356eR5a2m5L2T6IKy55+t5L+h5p2h5Lu25rK755aX6L+Q5Yqo5Lqn5Lia5Lya6K6u5a+86Iiq5YWI55Sf6IGU55uf5Y+v5piv5ZWP6aGM57uT5p6E5L2c55So6LCD5p+l6LOH5paZ6Ieq5Yqo6LSf6LSj5Yac5Lia6K6/6Zeu5a6e5pa95o6l5Y+X6K6o6K666YKj5Liq5Y+N6aaI5Yqg5by65aWz5oCn6IyD5Zu05pyN5YuZ5LyR6Zey5LuK5pel5a6i5pyN6KeA55yL5Y+C5Yqg55qE6K+d5LiA54K55L+d6K+B5Zu+5Lmm5pyJ5pWI5rWL6K+V56e75Yqo5omN6IO95Yaz5a6a6IKh56Wo5LiN5pat6ZyA5rGC5LiN5b6X5Yqe5rOV5LmL6Ze06YeH55So6JCl6ZSA5oqV6K+J55uu5qCH54ix5oOF5pGE5b2x5pyJ5Lqb6KSH6KO95paH5a2m5py65Lya5pWw5a2X6KOF5L+u6LSt54mp5Yac5p2R5YWo6Z2i57K+5ZOB5YW25a6e5LqL5oOF5rC05bmz5o+Q56S65LiK5biC6LCi6LCi5pmu6YCa5pWZ5biI5LiK5Lyg57G75Yir5q2M5puy5oul5pyJ5Yib5paw6YWN5Lu25Y+q6KaB5pe25Luj6LOH6KiK6L6+5Yiw5Lq655Sf6K6i6ZiF6ICB5biI5bGV56S65b+D55CG6LS05a2Q57ay56uZ5Li76aGM6Ieq54S257qn5Yir566A5Y2V5pS56Z2p6YKj5Lqb5p2l6K+05omT5byA5Luj56CB5Yig6Zmk6K+B5Yi46IqC55uu6YeN54K55qyh5pW45aSa5bCR6KeE5YiS6LWE6YeR5om+5Yiw5Lul5ZCO5aSn5YWo5Li76aG15pyA5L2z5Zue562U5aSp5LiL5L+d6Zqc546w5Luj5qOA5p+l5oqV56Wo5bCP5pe25rKS5pyJ5q2j5bi455Sa6Iez5Luj55CG55uu5b2V5YWs5byA5aSN5Yi26YeR6J6N5bm456aP54mI5pys5b2i5oiQ5YeG5aSH6KGM5oOF5Zue5Yiw5oCd5oOz5oCO5qC35Y2P6K6u6K6k6K+B5pyA5aW95Lqn55Sf5oyJ54Wn5pyN6KOF5bm/5Lic5Yqo5ryr6YeH6LSt5paw5omL57uE5Zu+6Z2i5p2/5Y+C6ICD5pS/5rK75a655piT5aSp5Zyw5Yqq5Yqb5Lq65Lus5Y2H57qn6YCf5bqm5Lq654mp6LCD5pW05rWB6KGM6YCg5oiQ5paH5a2X6Z+p5Zu96LS45piT5byA5bGV55u46Zec6KGo546w5b2x6KeG5aaC5q2k576O5a655aSn5bCP5oql6YGT5p2h5qy+5b+D5oOF6K645aSa5rOV6KeE5a625bGF5Lmm5bqX6L+e5o6l56uL5Y2z5Li+5oql5oqA5ben5aWl6L+Q55m75YWl5Lul5p2l55CG6K665LqL5Lu26Ieq55Sx5Lit5Y2O5Yqe5YWs5aaI5aaI55yf5q2j5LiN6ZSZ5YWo5paH5ZCI5ZCM5Lu35YC85Yir5Lq655uR552j5YW35L2T5LiW57qq5Zui6Zif5Yib5Lia5om/5ouF5aKe6ZW/5pyJ5Lq65L+d5oyB5ZWG5a6257u05L+u5Y+w5rm+5bem5Y+z6IKh5Lu9562U5qGI5a6e6ZmF55S15L+h57uP55CG55Sf5ZG95a6j5Lyg5Lu75Yqh5q2j5byP54m56Imy5LiL5p2l5Y2P5Lya5Y+q6IO95b2T54S26YeN5paw5YWn5a655oyH5a+86L+Q6KGM5pel5b+X6LOj5a626LaF6L+H5Zyf5Zyw5rWZ5rGf5pSv5LuY5o6o5Ye656uZ6ZW/5p2t5bee5omn6KGM5Yi26YCg5LmL5LiA5o6o5bm/546w5Zy65o+P6L+w5Y+Y5YyW5Lyg57uf5q2M5omL5L+d6Zmp6K++56iL5Yy755aX57uP6L+H6L+H5Y675LmL5YmN5pS25YWl5bm05bqm5p2C5b+X576O5Li95pyA6auY55m76ZmG5pyq5p2l5Yqg5bel5YWN6LSj5pWZ56iL54mI5Z2X6Lqr5L2T6YeN5bqG5Ye65ZSu5oiQ5pys5b2i5byP5Zyf6LGG5Ye65YO55Lic5pa56YKu566x5Y2X5Lqs5rGC6IGM5Y+W5b6X6IGM5L2N55u45L+h6aG16Z2i5YiG6ZKf572R6aG156Gu5a6a5Zu+5L6L572R5Z2A56ev5p6B6ZSZ6K+v55uu55qE5a6d6LSd5py65YWz6aOO6Zmp5o6I5p2D55eF5q+S5a6g54mp6Zmk5LqG6KmV6KuW55a+55eF5Y+K5pe25rGC6LSt56uZ54K55YS/56ul5q+P5aSp5Lit5aSu6K6k6K+G5q+P5Liq5aSp5rSl5a2X5L2T5Y+w54Gj57u05oqk5pys6aG15Liq5oCn5a6Y5pa55bi46KeB55u45py65oiY55Wl5bqU5b2T5b6L5biI5pa55L6/5qCh5Zut6IKh5biC5oi/5bGL5qCP55uu5ZGY5bel5a+86Ie056qB54S26YGT5YW35pys572R57uT5ZCI5qGj5qGI5Yqz5Yqo5Y+m5aSW576O5YWD5byV6LW35pS55Y+Y56ys5Zub5Lya6K6h6Kqq5piO6ZqQ56eB5a6d5a6d6KeE6IyD5raI6LS55YWx5ZCM5b+Y6K6w5L2T57O75bim5p2l5ZCN5a2X55m86KGo5byA5pS+5Yqg55uf5Y+X5Yiw5LqM5omL5aSn6YeP5oiQ5Lq65pWw6YeP5YWx5Lqr5Yy65Z+f5aWz5a2p5Y6f5YiZ5omA5Zyo57uT5p2f6YCa5L+h6LaF57qn6YWN572u5b2T5pe25LyY56eA5oCn5oSf5oi/5Lqn6YGK5oiy5Ye65Y+j5o+Q5Lqk5bCx5Lia5L+d5YGl56iL5bqm5Y+C5pWw5LqL5Lia5pW05Liq5bGx5Lic5oOF5oSf54m55q6K5YiG6aGe5pCc5bCL5bGe5LqO6Zeo5oi36LSi5Yqh5aOw6Z+z5Y+K5YW26LSi57uP5Z2a5oyB5bmy6YOo5oiQ56uL5Yip55uK6ICD6JmR5oiQ6YO95YyF6KOF55So5oi25q+U6LWb5paH5piO5oub5ZWG5a6M5pW055yf5piv55y8552b5LyZ5Ly05aiB5pyb6aKG5Z+f5Y2r55Sf5LyY5oOg6KuW5aOH5YWs5YWx6Imv5aW95YWF5YiG56ym5ZCI6ZmE5Lu254m554K55LiN5Y+v6Iux5paH6LWE5Lqn5qC55pys5piO5pi+5a+G56K85YWs5LyX5rCR5peP5pu05Yqg5Lqr5Y+X5ZCM5a2m5ZCv5Yqo6YCC5ZCI5Y6f5p2l6Zeu562U5pys5paH576O6aOf57u/6Imy56iz5a6a57uI5LqO55Sf54mp5L6b5rGC5pCc54uQ5Yqb6YeP5Lil6YeN5rC46L+c5YaZ55yf5pyJ6ZmQ56ue5LqJ5a+56LGh6LS555So5LiN5aW957ud5a+55Y2B5YiG5L+D6L+b54K56K+E5b2x6Z+z5LyY5Yq/5LiN5bCR5qyj6LWP5bm25LiU5pyJ54K55pa55ZCR5YWo5paw5L+h55So6K6+5pa95b2i6LGh6LWE5qC856qB56C06ZqP552A6YeN5aSn5LqO5piv5q+V5Lia5pm66IO95YyW5bel5a6M576O5ZWG5Z+O57uf5LiA5Ye654mI5omT6YCg55Si5ZOB5qaC5Ya155So5LqO5L+d55WZ5Zug57Sg5Lit5ZyL5a2Y5YKo6LS05Zu+5pyA5oSb6ZW/5pyf5Y+j5Lu355CG6LSi5Z+65Zyw5a6J5o6S5q2m5rGJ6YeM6Z2i5Yib5bu65aSp56m66aaW5YWI5a6M5ZaE6amx5Yqo5LiL6Z2i5LiN5YaN6K+a5L+h5oSP5LmJ6Ziz5YWJ6Iux5Zu95ryC5Lqu5Yab5LqL546p5a62576k5LyX5Yac5rCR5Y2z5Y+v5ZCN56ix5a625YW35Yqo55S75oOz5Yiw5rOo5piO5bCP5a2m5oCn6IO96ICD56CU56Gs5Lu26KeC55yL5riF5qWa5pCe56yR6aaW6aCB6buE6YeR6YCC55So5rGf6IuP55yf5a6e5Li7566h6Zi25q616Ki75YaK57+76K+R5p2D5Yip5YGa5aW95Ly85LmO6YCa6K6v5pa95bel54uA5oWL5Lmf6K64546v5L+d5Z+55YW75qaC5b+15aSn5Z6L5py656Wo55CG6Kej5Yy/5ZCNY3VhbmRvZW52aWFybWFkcmlkYnVzY2FyaW5pY2lvdGllbXBvcG9ycXVlY3VlbnRhZXN0YWRvcHVlZGVuanVlZ29zY29udHJhZXN0w6Fubm9tYnJldGllbmVucGVyZmlsbWFuZXJhYW1pZ29zY2l1ZGFkY2VudHJvYXVucXVlcHVlZGVzZGVudHJvcHJpbWVycHJlY2lvc2Vnw7puYnVlbm9zdm9sdmVycHVudG9zc2VtYW5haGFiw61hYWdvc3RvbnVldm9zdW5pZG9zY2FybG9zZXF1aXBvbmnDsW9zbXVjaG9zYWxndW5hY29ycmVvaW1hZ2VucGFydGlyYXJyaWJhbWFyw61haG9tYnJlZW1wbGVvdmVyZGFkY2FtYmlvbXVjaGFzZnVlcm9ucGFzYWRvbMOtbmVhcGFyZWNlbnVldmFzY3Vyc29zZXN0YWJhcXVpZXJvbGlicm9zY3VhbnRvYWNjZXNvbWlndWVsdmFyaW9zY3VhdHJvdGllbmVzZ3J1cG9zc2Vyw6FuZXVyb3BhbWVkaW9zZnJlbnRlYWNlcmNhZGVtw6Fzb2ZlcnRhY29jaGVzbW9kZWxvaXRhbGlhbGV0cmFzYWxnw7puY29tcHJhY3VhbGVzZXhpc3RlY3VlcnBvc2llbmRvcHJlbnNhbGxlZ2FydmlhamVzZGluZXJvbXVyY2lhcG9kcsOhcHVlc3RvZGlhcmlvcHVlYmxvcXVpZXJlbWFudWVscHJvcGlvY3Jpc2lzY2llcnRvc2VndXJvbXVlcnRlZnVlbnRlY2VycmFyZ3JhbmRlZWZlY3RvcGFydGVzbWVkaWRhcHJvcGlhb2ZyZWNldGllcnJhZS1tYWlsdmFyaWFzZm9ybWFzZnV0dXJvb2JqZXRvc2VndWlycmllc2dvbm9ybWFzbWlzbW9zw7puaWNvY2FtaW5vc2l0aW9zcmF6w7NuZGViaWRvcHJ1ZWJhdG9sZWRvdGVuw61hamVzw7pzZXNwZXJvY29jaW5hb3JpZ2VudGllbmRhY2llbnRvY8OhZGl6aGFibGFyc2Vyw61hbGF0aW5hZnVlcnphZXN0aWxvZ3VlcnJhZW50cmFyw6l4aXRvbMOzcGV6YWdlbmRhdsOtZGVvZXZpdGFycGFnaW5hbWV0cm9zamF2aWVycGFkcmVzZsOhY2lsY2FiZXphw6FyZWFzc2FsaWRhZW52w61vamFww7NuYWJ1c29zYmllbmVzdGV4dG9zbGxldmFycHVlZGFuZnVlcnRlY29tw7puY2xhc2VzaHVtYW5vdGVuaWRvYmlsYmFvdW5pZGFkZXN0w6FzZWRpdGFyY3JlYWRv0LTQu9GP0YfRgtC+0LrQsNC60LjQu9C40Y3RgtC+0LLRgdC10LXQs9C+0L/RgNC40YLQsNC60LXRidC10YPQttC10JrQsNC60LHQtdC30LHRi9C70L7QvdC40JLRgdC10L/QvtC00K3RgtC+0YLQvtC80YfQtdC80L3QtdGC0LvQtdGC0YDQsNC30L7QvdCw0LPQtNC10LzQvdC10JTQu9GP0J/RgNC40L3QsNGB0L3QuNGF0YLQtdC80LrRgtC+0LPQvtC00LLQvtGC0YLQsNC80KHQqNCQ0LzQsNGP0KfRgtC+0LLQsNGB0LLQsNC80LXQvNGD0KLQsNC60LTQstCw0L3QsNC80Y3RgtC40Y3RgtGD0JLQsNC80YLQtdGF0L/RgNC+0YLRg9GC0L3QsNC00LTQvdGP0JLQvtGC0YLRgNC40L3QtdC50JLQsNGB0L3QuNC80YHQsNC80YLQvtGC0YDRg9Cx0J7QvdC40LzQuNGA0L3QtdC10J7QntCe0LvQuNGG0Y3RgtCw0J7QvdCw0L3QtdC80LTQvtC80LzQvtC50LTQstC10L7QvdC+0YHRg9C04KSV4KWH4KS54KWI4KSV4KWA4KS44KWH4KSV4KS+4KSV4KWL4KSU4KSw4KSq4KSw4KSo4KWH4KSP4KSV4KSV4KS/4KSt4KWA4KSH4KS44KSV4KSw4KSk4KWL4KS54KWL4KSG4KSq4KS54KWA4KSv4KS54KSv4KS+4KSk4KSV4KSl4KS+amFncmFu4KSG4KSc4KSc4KWL4KSF4KSs4KSm4KWL4KSX4KSI4KSc4KS+4KSX4KSP4KS54KSu4KSH4KSo4KS14KS54KSv4KWH4KSl4KWH4KSl4KWA4KSY4KSw4KSc4KSs4KSm4KWA4KSV4KSI4KSc4KWA4KS14KWH4KSo4KSI4KSo4KSP4KS54KSw4KSJ4KS44KSu4KWH4KSV4KSu4KS14KWL4KSy4KWH4KS44KSs4KSu4KSI4KSm4KWH4KST4KSw4KSG4KSu4KSs4KS44KSt4KSw4KSs4KSo4KSa4KSy4KSu4KSo4KSG4KSX4KS44KWA4KSy4KWA2LnZhNmJ2KXZhNmJ2YfYsNin2KLYrtix2LnYr9iv2KfZhNmJ2YfYsNmH2LXZiNix2LrZitix2YPYp9mG2YjZhNin2KjZitmG2LnYsdi22LDZhNmD2YfZhtin2YrZiNmF2YLYp9mE2LnZhNmK2KfZhtin2YTZg9mG2K3YqtmJ2YLYqNmE2YjYrdip2KfYrtix2YHZgti32LnYqNiv2LHZg9mG2KXYsNin2YPZhdin2KfYrdiv2KXZhNin2YHZitmH2KjYudi22YPZitmB2KjYrdir2YjZhdmG2YjZh9mI2KPZhtin2KzYr9in2YTZh9in2LPZhNmF2LnZhtiv2YTZitiz2LnYqNix2LXZhNmJ2YXZhtiw2KjZh9in2KPZhtmH2YXYq9mE2YPZhtiq2KfZhNin2K3Zitir2YXYtdix2LTYsdit2K3ZiNmE2YjZgdmK2KfYsNin2YTZg9mE2YXYsdip2KfZhtiq2KfZhNmB2KPYqNmI2K7Yp9i12KPZhtiq2KfZhtmH2KfZhNmK2LnYttmI2YjZgtiv2KfYqNmG2K7Zitix2KjZhtiq2YTZg9mF2LTYp9ih2YjZh9mK2KfYqNmI2YLYtdi12YjZhdin2LHZgtmF2KPYrdiv2YbYrdmG2LnYr9mF2LHYo9mK2KfYrdip2YPYqtio2K/ZiNmG2YrYrNio2YXZhtmH2KrYrdiq2KzZh9ip2LPZhtip2YrYqtmF2YPYsdip2LrYstip2YbZgdiz2KjZitiq2YTZhNmH2YTZhtin2KrZhNmD2YLZhNio2YTZhdin2LnZhtmH2KPZiNmE2LTZitih2YbZiNix2KPZhdin2YHZitmD2KjZg9mE2LDYp9iq2LHYqtio2KjYo9mG2YfZhdiz2KfZhtmD2KjZiti52YHZgtiv2K3Ys9mG2YTZh9mF2LTYudix2KPZh9mE2LTZh9ix2YLYt9ix2LfZhNiocHJvZmlsZXNlcnZpY2VkZWZhdWx0aGltc2VsZmRldGFpbHNjb250ZW50c3VwcG9ydHN0YXJ0ZWRtZXNzYWdlc3VjY2Vzc2Zhc2hpb248dGl0bGU+Y291bnRyeWFjY291bnRjcmVhdGVkc3Rvcmllc3Jlc3VsdHNydW5uaW5ncHJvY2Vzc3dyaXRpbmdvYmplY3RzdmlzaWJsZXdlbGNvbWVhcnRpY2xldW5rbm93bm5ldHdvcmtjb21wYW55ZHluYW1pY2Jyb3dzZXJwcml2YWN5cHJvYmxlbVNlcnZpY2VyZXNwZWN0ZGlzcGxheXJlcXVlc3RyZXNlcnZld2Vic2l0ZWhpc3RvcnlmcmllbmRzb3B0aW9uc3dvcmtpbmd2ZXJzaW9ubWlsbGlvbmNoYW5uZWx3aW5kb3cuYWRkcmVzc3Zpc2l0ZWR3ZWF0aGVyY29ycmVjdHByb2R1Y3RlZGlyZWN0Zm9yd2FyZHlvdSBjYW5yZW1vdmVkc3ViamVjdGNvbnRyb2xhcmNoaXZlY3VycmVudHJlYWRpbmdsaWJyYXJ5bGltaXRlZG1hbmFnZXJmdXJ0aGVyc3VtbWFyeW1hY2hpbmVtaW51dGVzcHJpdmF0ZWNvbnRleHRwcm9ncmFtc29jaWV0eW51bWJlcnN3cml0dGVuZW5hYmxlZHRyaWdnZXJzb3VyY2VzbG9hZGluZ2VsZW1lbnRwYXJ0bmVyZmluYWxseXBlcmZlY3RtZWFuaW5nc3lzdGVtc2tlZXBpbmdjdWx0dXJlJnF1b3Q7LGpvdXJuYWxwcm9qZWN0c3VyZmFjZXMmcXVvdDtleHBpcmVzcmV2aWV3c2JhbGFuY2VFbmdsaXNoQ29udGVudHRocm91Z2hQbGVhc2Ugb3BpbmlvbmNvbnRhY3RhdmVyYWdlcHJpbWFyeXZpbGxhZ2VTcGFuaXNoZ2FsbGVyeWRlY2xpbmVtZWV0aW5nbWlzc2lvbnBvcHVsYXJxdWFsaXR5bWVhc3VyZWdlbmVyYWxzcGVjaWVzc2Vzc2lvbnNlY3Rpb253cml0ZXJzY291bnRlcmluaXRpYWxyZXBvcnRzZmlndXJlc21lbWJlcnNob2xkaW5nZGlzcHV0ZWVhcmxpZXJleHByZXNzZGlnaXRhbHBpY3R1cmVBbm90aGVybWFycmllZHRyYWZmaWNsZWFkaW5nY2hhbmdlZGNlbnRyYWx2aWN0b3J5aW1hZ2VzL3JlYXNvbnNzdHVkaWVzZmVhdHVyZWxpc3RpbmdtdXN0IGJlc2Nob29sc1ZlcnNpb251c3VhbGx5ZXBpc29kZXBsYXlpbmdncm93aW5nb2J2aW91c292ZXJsYXlwcmVzZW50YWN0aW9uczwvdWw+DQp3cmFwcGVyYWxyZWFkeWNlcnRhaW5yZWFsaXR5c3RvcmFnZWFub3RoZXJkZXNrdG9wb2ZmZXJlZHBhdHRlcm51bnVzdWFsRGlnaXRhbGNhcGl0YWxXZWJzaXRlZmFpbHVyZWNvbm5lY3RyZWR1Y2VkQW5kcm9pZGRlY2FkZXNyZWd1bGFyICZhbXA7IGFuaW1hbHNyZWxlYXNlQXV0b21hdGdldHRpbmdtZXRob2Rzbm90aGluZ1BvcHVsYXJjYXB0aW9ubGV0dGVyc2NhcHR1cmVzY2llbmNlbGljZW5zZWNoYW5nZXNFbmdsYW5kPTEmYW1wO0hpc3RvcnkgPSBuZXcgQ2VudHJhbHVwZGF0ZWRTcGVjaWFsTmV0d29ya3JlcXVpcmVjb21tZW50d2FybmluZ0NvbGxlZ2V0b29sYmFycmVtYWluc2JlY2F1c2VlbGVjdGVkRGV1dHNjaGZpbmFuY2V3b3JrZXJzcXVpY2tseWJldHdlZW5leGFjdGx5c2V0dGluZ2Rpc2Vhc2VTb2NpZXR5d2VhcG9uc2V4aGliaXQmbHQ7IS0tQ29udHJvbGNsYXNzZXNjb3ZlcmVkb3V0bGluZWF0dGFja3NkZXZpY2VzKHdpbmRvd3B1cnBvc2V0aXRsZT0iTW9iaWxlIGtpbGxpbmdzaG93aW5nSXRhbGlhbmRyb3BwZWRoZWF2aWx5ZWZmZWN0cy0xJ10pOwpjb25maXJtQ3VycmVudGFkdmFuY2VzaGFyaW5nb3BlbmluZ2RyYXdpbmdiaWxsaW9ub3JkZXJlZEdlcm1hbnlyZWxhdGVkPC9mb3JtPmluY2x1ZGV3aGV0aGVyZGVmaW5lZFNjaWVuY2VjYXRhbG9nQXJ0aWNsZWJ1dHRvbnNsYXJnZXN0dW5pZm9ybWpvdXJuZXlzaWRlYmFyQ2hpY2Fnb2hvbGlkYXlHZW5lcmFscGFzc2FnZSwmcXVvdDthbmltYXRlZmVlbGluZ2Fycml2ZWRwYXNzaW5nbmF0dXJhbHJvdWdobHkuCgpUaGUgYnV0IG5vdGRlbnNpdHlCcml0YWluQ2hpbmVzZWxhY2sgb2Z0cmlidXRlSXJlbGFuZCIgZGF0YS1mYWN0b3JzcmVjZWl2ZXRoYXQgaXNMaWJyYXJ5aHVzYmFuZGluIGZhY3RhZmZhaXJzQ2hhcmxlc3JhZGljYWxicm91Z2h0ZmluZGluZ2xhbmRpbmc6bGFuZz0icmV0dXJuIGxlYWRlcnNwbGFubmVkcHJlbWl1bXBhY2thZ2VBbWVyaWNhRWRpdGlvbl0mcXVvdDtNZXNzYWdlbmVlZCB0b3ZhbHVlPSJjb21wbGV4bG9va2luZ3N0YXRpb25iZWxpZXZlc21hbGxlci1tb2JpbGVyZWNvcmRzd2FudCB0b2tpbmQgb2ZGaXJlZm94eW91IGFyZXNpbWlsYXJzdHVkaWVkbWF4aW11bWhlYWRpbmdyYXBpZGx5Y2xpbWF0ZWtpbmdkb21lbWVyZ2VkYW1vdW50c2ZvdW5kZWRwaW9uZWVyZm9ybXVsYWR5bmFzdHlob3cgdG8gU3VwcG9ydHJldmVudWVlY29ub215UmVzdWx0c2Jyb3RoZXJzb2xkaWVybGFyZ2VseWNhbGxpbmcuJnF1b3Q7QWNjb3VudEVkd2FyZCBzZWdtZW50Um9iZXJ0IGVmZm9ydHNQYWNpZmljbGVhcm5lZHVwIHdpdGhoZWlnaHQ6d2UgaGF2ZUFuZ2VsZXNuYXRpb25zX3NlYXJjaGFwcGxpZWRhY3F1aXJlbWFzc2l2ZWdyYW50ZWQ6IGZhbHNldHJlYXRlZGJpZ2dlc3RiZW5lZml0ZHJpdmluZ1N0dWRpZXNtaW5pbXVtcGVyaGFwc21vcm5pbmdzZWxsaW5naXMgdXNlZHJldmVyc2V2YXJpYW50IHJvbGU9Im1pc3NpbmdhY2hpZXZlcHJvbW90ZXN0dWRlbnRzb21lb25lZXh0cmVtZXJlc3RvcmVib3R0b206ZXZvbHZlZGFsbCB0aGVzaXRlbWFwZW5nbGlzaHdheSB0byAgQXVndXN0c3ltYm9sc0NvbXBhbnltYXR0ZXJzbXVzaWNhbGFnYWluc3RzZXJ2aW5nfSkoKTsNCnBheW1lbnR0cm91YmxlY29uY2VwdGNvbXBhcmVwYXJlbnRzcGxheWVyc3JlZ2lvbnNtb25pdG9yICcnVGhlIHdpbm5pbmdleHBsb3JlYWRhcHRlZEdhbGxlcnlwcm9kdWNlYWJpbGl0eWVuaGFuY2VjYXJlZXJzKS4gVGhlIGNvbGxlY3RTZWFyY2ggYW5jaWVudGV4aXN0ZWRmb290ZXIgaGFuZGxlcnByaW50ZWRjb25zb2xlRWFzdGVybmV4cG9ydHN3aW5kb3dzQ2hhbm5lbGlsbGVnYWxuZXV0cmFsc3VnZ2VzdF9oZWFkZXJzaWduaW5nLmh0bWwiPnNldHRsZWR3ZXN0ZXJuY2F1c2luZy13ZWJraXRjbGFpbWVkSnVzdGljZWNoYXB0ZXJ2aWN0aW1zVGhvbWFzIG1vemlsbGFwcm9taXNlcGFydGllc2VkaXRpb25vdXRzaWRlOmZhbHNlLGh1bmRyZWRPbHltcGljX2J1dHRvbmF1dGhvcnNyZWFjaGVkY2hyb25pY2RlbWFuZHNzZWNvbmRzcHJvdGVjdGFkb3B0ZWRwcmVwYXJlbmVpdGhlcmdyZWF0bHlncmVhdGVyb3ZlcmFsbGltcHJvdmVjb21tYW5kc3BlY2lhbHNlYXJjaC53b3JzaGlwZnVuZGluZ3Rob3VnaHRoaWdoZXN0aW5zdGVhZHV0aWxpdHlxdWFydGVyQ3VsdHVyZXRlc3RpbmdjbGVhcmx5ZXhwb3NlZEJyb3dzZXJsaWJlcmFsfSBjYXRjaFByb2plY3RleGFtcGxlaGlkZSgpO0Zsb3JpZGFhbnN3ZXJzYWxsb3dlZEVtcGVyb3JkZWZlbnNlc2VyaW91c2ZyZWVkb21TZXZlcmFsLWJ1dHRvbkZ1cnRoZXJvdXQgb2YgIT0gbnVsbHRyYWluZWREZW5tYXJrdm9pZCgwKS9hbGwuanNwcmV2ZW50UmVxdWVzdFN0ZXBoZW4KCldoZW4gb2JzZXJ2ZTwvaDI+DQpNb2Rlcm4gcHJvdmlkZSIgYWx0PSJib3JkZXJzLgoKRm9yIAoKTWFueSBhcnRpc3RzcG93ZXJlZHBlcmZvcm1maWN0aW9udHlwZSBvZm1lZGljYWx0aWNrZXRzb3Bwb3NlZENvdW5jaWx3aXRuZXNzanVzdGljZUdlb3JnZSBCZWxnaXVtLi4uPC9hPnR3aXR0ZXJub3RhYmx5d2FpdGluZ3dhcmZhcmUgT3RoZXIgcmFua2luZ3BocmFzZXNtZW50aW9uc3Vydml2ZXNjaG9sYXI8L3A+DQogQ291bnRyeWlnbm9yZWRsb3NzIG9manVzdCBhc0dlb3JnaWFzdHJhbmdlPGhlYWQ+PHN0b3BwZWQxJ10pOw0KaXNsYW5kc25vdGFibGVib3JkZXI6bGlzdCBvZmNhcnJpZWQxMDAsMDAwPC9oMz4KIHNldmVyYWxiZWNvbWVzc2VsZWN0IHdlZGRpbmcwMC5odG1sbW9uYXJjaG9mZiB0aGV0ZWFjaGVyaGlnaGx5IGJpb2xvZ3lsaWZlIG9mb3IgZXZlbnJpc2Ugb2YmcmFxdW87cGx1c29uZWh1bnRpbmcodGhvdWdoRG91Z2xhc2pvaW5pbmdjaXJjbGVzRm9yIHRoZUFuY2llbnRWaWV0bmFtdmVoaWNsZXN1Y2ggYXNjcnlzdGFsdmFsdWUgPVdpbmRvd3NlbmpveWVkYSBzbWFsbGFzc3VtZWQ8YSBpZD0iZm9yZWlnbiBBbGwgcmlob3cgdGhlRGlzcGxheXJldGlyZWRob3dldmVyaGlkZGVuO2JhdHRsZXNzZWVraW5nY2FiaW5ldHdhcyBub3Rsb29rIGF0Y29uZHVjdGdldCB0aGVKYW51YXJ5aGFwcGVuc3R1cm5pbmdhOmhvdmVyT25saW5lIEZyZW5jaCBsYWNraW5ndHlwaWNhbGV4dHJhY3RlbmVtaWVzZXZlbiBpZmdlbmVyYXRkZWNpZGVkYXJlIG5vdC9zZWFyY2hiZWxpZWZzLWltYWdlOmxvY2F0ZWRzdGF0aWMubG9naW4iPmNvbnZlcnR2aW9sZW50ZW50ZXJlZGZpcnN0Ij5jaXJjdWl0RmlubGFuZGNoZW1pc3RzaGUgd2FzMTBweDsiPmFzIHN1Y2hkaXZpZGVkPC9zcGFuPndpbGwgYmVsaW5lIG9mYSBncmVhdG15c3RlcnkvaW5kZXguZmFsbGluZ2R1ZSB0byByYWlsd2F5Y29sbGVnZW1vbnN0ZXJkZXNjZW50aXQgd2l0aG51Y2xlYXJKZXdpc2ggcHJvdGVzdEJyaXRpc2hmbG93ZXJzcHJlZGljdHJlZm9ybXNidXR0b24gd2hvIHdhc2xlY3R1cmVpbnN0YW50c3VpY2lkZWdlbmVyaWNwZXJpb2RzbWFya2V0c1NvY2lhbCBmaXNoaW5nY29tYmluZWdyYXBoaWN3aW5uZXJzPGJyIC8+PGJ5IHRoZSBOYXR1cmFsUHJpdmFjeWNvb2tpZXNvdXRjb21lcmVzb2x2ZVN3ZWRpc2hicmllZmx5UGVyc2lhbnNvIG11Y2hDZW50dXJ5ZGVwaWN0c2NvbHVtbnNob3VzaW5nc2NyaXB0c25leHQgdG9iZWFyaW5nbWFwcGluZ3JldmlzZWRqUXVlcnkoLXdpZHRoOnRpdGxlIj50b29sdGlwU2VjdGlvbmRlc2lnbnNUdXJraXNoeW91bmdlci5tYXRjaCh9KSgpOwoKYnVybmluZ29wZXJhdGVkZWdyZWVzc291cmNlPVJpY2hhcmRjbG9zZWx5cGxhc3RpY2VudHJpZXM8L3RyPg0KY29sb3I6I3VsIGlkPSJwb3NzZXNzcm9sbGluZ3BoeXNpY3NmYWlsaW5nZXhlY3V0ZWNvbnRlc3RsaW5rIHRvRGVmYXVsdDxiciAvPgo6IHRydWUsY2hhcnRlcnRvdXJpc21jbGFzc2ljcHJvY2VlZGV4cGxhaW48L2gxPg0Kb25saW5lLj94bWwgdmVoZWxwaW5nZGlhbW9uZHVzZSB0aGVhaXJsaW5lZW5kIC0tPikuYXR0cihyZWFkZXJzaG9zdGluZyNmZmZmZmZyZWFsaXplVmluY2VudHNpZ25hbHMgc3JjPSIvUHJvZHVjdGRlc3BpdGVkaXZlcnNldGVsbGluZ1B1YmxpYyBoZWxkIGluSm9zZXBoIHRoZWF0cmVhZmZlY3RzPHN0eWxlPmEgbGFyZ2Vkb2Vzbid0bGF0ZXIsIEVsZW1lbnRmYXZpY29uY3JlYXRvckh1bmdhcnlBaXJwb3J0c2VlIHRoZXNvIHRoYXRNaWNoYWVsU3lzdGVtc1Byb2dyYW1zLCBhbmQgIHdpZHRoPWUmcXVvdDt0cmFkaW5nbGVmdCI+CnBlcnNvbnNHb2xkZW4gQWZmYWlyc2dyYW1tYXJmb3JtaW5nZGVzdHJveWlkZWEgb2ZjYXNlIG9mb2xkZXN0IHRoaXMgaXMuc3JjID0gY2FydG9vbnJlZ2lzdHJDb21tb25zTXVzbGltc1doYXQgaXNpbiBtYW55bWFya2luZ3JldmVhbHNJbmRlZWQsZXF1YWxseS9zaG93X2FvdXRkb29yZXNjYXBlKEF1c3RyaWFnZW5ldGljc3lzdGVtLEluIHRoZSBzaXR0aW5nSGUgYWxzb0lzbGFuZHNBY2FkZW15CgkJPCEtLURhbmllbCBiaW5kaW5nYmxvY2siPmltcG9zZWR1dGlsaXplQWJyYWhhbShleGNlcHR7d2lkdGg6cHV0dGluZykuaHRtbCh8fCBbXTsKREFUQVsgKmtpdGNoZW5tb3VudGVkYWN0dWFsIGRpYWxlY3RtYWlubHkgX2JsYW5rJ2luc3RhbGxleHBlcnRzaWYodHlwZUl0IGFsc28mY29weTsgIj5UZXJtc2Jvcm4gaW5PcHRpb25zZWFzdGVybnRhbGtpbmdjb25jZXJuZ2FpbmVkIG9uZ29pbmdqdXN0aWZ5Y3JpdGljc2ZhY3RvcnlpdHMgb3duYXNzYXVsdGludml0ZWRsYXN0aW5naGlzIG93bmhyZWY9Ii8iIHJlbD0iZGV2ZWxvcGNvbmNlcnRkaWFncmFtZG9sbGFyc2NsdXN0ZXJwaHA/aWQ9YWxjb2hvbCk7fSkoKTt1c2luZyBhPjxzcGFuPnZlc3NlbHNyZXZpdmFsQWRkcmVzc2FtYXRldXJhbmRyb2lkYWxsZWdlZGlsbG5lc3N3YWxraW5nY2VudGVyc3F1YWxpZnltYXRjaGVzdW5pZmllZGV4dGluY3REZWZlbnNlZGllZCBpbgoJPCEtLSBjdXN0b21zbGlua2luZ0xpdHRsZSBCb29rIG9mZXZlbmluZ21pbi5qcz9hcmUgdGhla29udGFrdHRvZGF5J3MuaHRtbCIgdGFyZ2V0PXdlYXJpbmdBbGwgUmlnOwp9KSgpO3JhaXNpbmcgQWxzbywgY3J1Y2lhbGFib3V0Ij5kZWNsYXJlLS0+CjxzY2ZpcmVmb3hhcyBtdWNoYXBwbGllc2luZGV4LCBzLCBidXQgdHlwZSA9IAoNCjwhLS10b3dhcmRzUmVjb3Jkc1ByaXZhdGVGb3JlaWduUHJlbWllcmNob2ljZXNWaXJ0dWFscmV0dXJuc0NvbW1lbnRQb3dlcmVkaW5saW5lO3BvdmVydHljaGFtYmVyTGl2aW5nIHZvbHVtZXNBbnRob255bG9naW4iIFJlbGF0ZWRFY29ub215cmVhY2hlc2N1dHRpbmdncmF2aXR5bGlmZSBpbkNoYXB0ZXItc2hhZG93Tm90YWJsZTwvdGQ+DQogcmV0dXJuc3RhZGl1bXdpZGdldHN2YXJ5aW5ndHJhdmVsc2hlbGQgYnl3aG8gYXJld29yayBpbmZhY3VsdHlhbmd1bGFyd2hvIGhhZGFpcnBvcnR0b3duIG9mCgpTb21lICdjbGljaydjaGFyZ2Vza2V5d29yZGl0IHdpbGxjaXR5IG9mKHRoaXMpO0FuZHJldyB1bmlxdWUgY2hlY2tlZG9yIG1vcmUzMDBweDsgcmV0dXJuO3JzaW9uPSJwbHVnaW5zd2l0aGluIGhlcnNlbGZTdGF0aW9uRmVkZXJhbHZlbnR1cmVwdWJsaXNoc2VudCB0b3RlbnNpb25hY3RyZXNzY29tZSB0b2ZpbmdlcnNEdWtlIG9mcGVvcGxlLGV4cGxvaXR3aGF0IGlzaGFybW9ueWEgbWFqb3IiOiJodHRwaW4gaGlzIG1lbnUiPgptb250aGx5b2ZmaWNlcmNvdW5jaWxnYWluaW5nZXZlbiBpblN1bW1hcnlkYXRlIG9mbG95YWx0eWZpdG5lc3NhbmQgd2FzZW1wZXJvcnN1cHJlbWVTZWNvbmQgaGVhcmluZ1J1c3NpYW5sb25nZXN0QWxiZXJ0YWxhdGVyYWxzZXQgb2Ygc21hbGwiPi5hcHBlbmRkbyB3aXRoZmVkZXJhbGJhbmsgb2ZiZW5lYXRoRGVzcGl0ZUNhcGl0YWxncm91bmRzKSwgYW5kIHBlcmNlbnRpdCBmcm9tY2xvc2luZ2NvbnRhaW5JbnN0ZWFkZmlmdGVlbmFzIHdlbGwueWFob28ucmVzcG9uZGZpZ2h0ZXJvYnNjdXJlcmVmbGVjdG9yZ2FuaWM9IE1hdGguZWRpdGluZ29ubGluZSBwYWRkaW5nYSB3aG9sZW9uZXJyb3J5ZWFyIG9mZW5kIG9mIGJhcnJpZXJ3aGVuIGl0aGVhZGVyIGhvbWUgb2ZyZXN1bWVkcmVuYW1lZHN0cm9uZz5oZWF0aW5ncmV0YWluc2Nsb3VkZnJ3YXkgb2YgTWFyY2ggMWtub3dpbmdpbiBwYXJ0QmV0d2Vlbmxlc3NvbnNjbG9zZXN0dmlydHVhbGxpbmtzIj5jcm9zc2VkRU5EIC0tPmZhbW91cyBhd2FyZGVkTGljZW5zZUhlYWx0aCBmYWlybHkgd2VhbHRoeW1pbmltYWxBZnJpY2FuY29tcGV0ZWxhYmVsIj5zaW5naW5nZmFybWVyc0JyYXNpbClkaXNjdXNzcmVwbGFjZUdyZWdvcnlmb250IGNvcHVyc3VlZGFwcGVhcnNtYWtlIHVwcm91bmRlZGJvdGggb2ZibG9ja2Vkc2F3IHRoZW9mZmljZXNjb2xvdXJzaWYoZG9jdXdoZW4gaGVlbmZvcmNlcHVzaChmdUF1Z3VzdCBVVEYtOCI+RmFudGFzeWluIG1vc3Rpbmp1cmVkVXN1YWxseWZhcm1pbmdjbG9zdXJlb2JqZWN0IGRlZmVuY2V1c2Ugb2YgTWVkaWNhbDxib2R5PgpldmlkZW50YmUgdXNlZGtleUNvZGVzaXh0ZWVuSXNsYW1pYyMwMDAwMDBlbnRpcmUgd2lkZWx5IGFjdGl2ZSAodHlwZW9mb25lIGNhbmNvbG9yID1zcGVha2VyZXh0ZW5kc1BoeXNpY3N0ZXJyYWluPHRib2R5PmZ1bmVyYWx2aWV3aW5nbWlkZGxlIGNyaWNrZXRwcm9waGV0c2hpZnRlZGRvY3RvcnNSdXNzZWxsIHRhcmdldGNvbXBhY3RhbGdlYnJhc29jaWFsLWJ1bGsgb2ZtYW4gYW5kPC90ZD4KIGhlIGxlZnQpLnZhbCgpZmFsc2UpO2xvZ2ljYWxiYW5raW5naG9tZSB0b25hbWluZyBBcml6b25hY3JlZGl0cyk7Cn0pOwpmb3VuZGVyaW4gdHVybkNvbGxpbnNiZWZvcmUgQnV0IHRoZWNoYXJnZWRUaXRsZSI+Q2FwdGFpbnNwZWxsZWRnb2RkZXNzVGFnIC0tPkFkZGluZzpidXQgd2FzUmVjZW50IHBhdGllbnRiYWNrIGluPWZhbHNlJkxpbmNvbG53ZSBrbm93Q291bnRlckp1ZGFpc21zY3JpcHQgYWx0ZXJlZCddKTsKICBoYXMgdGhldW5jbGVhckV2ZW50Jyxib3RoIGlubm90IGFsbAoKPCEtLSBwbGFjaW5naGFyZCB0byBjZW50ZXJzb3J0IG9mY2xpZW50c3N0cmVldHNCZXJuYXJkYXNzZXJ0c3RlbmQgdG9mYW50YXN5ZG93biBpbmhhcmJvdXJGcmVlZG9tamV3ZWxyeS9hYm91dC4uc2VhcmNobGVnZW5kc2lzIG1hZGVtb2Rlcm4gb25seSBvbm9ubHkgdG9pbWFnZSIgbGluZWFyIHBhaW50ZXJhbmQgbm90cmFyZWx5IGFjcm9ueW1kZWxpdmVyc2hvcnRlcjAwJmFtcDthcyBtYW55d2lkdGg9Ii8qIDwhW0N0aXRsZSA9b2YgdGhlIGxvd2VzdCBwaWNrZWQgZXNjYXBlZHVzZXMgb2ZwZW9wbGVzIFB1YmxpY01hdHRoZXd0YWN0aWNzZGFtYWdlZHdheSBmb3JsYXdzIG9mZWFzeSB0byB3aW5kb3dzdHJvbmcgIHNpbXBsZX1jYXRjaChzZXZlbnRoaW5mb2JveHdlbnQgdG9wYWludGVkY2l0aXplbkkgZG9uJ3RyZXRyZWF0LiBTb21lIHd3LiIpOwpib21iaW5nbWFpbHRvOm1hZGUgaW4uIE1hbnkgY2Fycmllc3x8e307d2l3b3JrIG9mc3lub255bWRlZmVhdHNmYXZvcmVkb3B0aWNhbHBhZ2VUcmF1bmxlc3Mgc2VuZGluZ2xlZnQiPjxjb21TY29yQWxsIHRoZWpRdWVyeS50b3VyaXN0Q2xhc3NpY2ZhbHNlIiBXaWxoZWxtc3VidXJic2dlbnVpbmViaXNob3BzLnNwbGl0KGdsb2JhbCBmb2xsb3dzYm9keSBvZm5vbWluYWxDb250YWN0c2VjdWxhcmxlZnQgdG9jaGllZmx5LWhpZGRlbi1iYW5uZXI8L2xpPgoKLiBXaGVuIGluIGJvdGhkaXNtaXNzRXhwbG9yZWFsd2F5cyB2aWEgdGhlc3Bhw7FvbHdlbGZhcmVydWxpbmcgYXJyYW5nZWNhcHRhaW5oaXMgc29ucnVsZSBvZmhlIHRvb2tpdHNlbGYsPTAmYW1wOyhjYWxsZWRzYW1wbGVzdG8gbWFrZWNvbS9wYWdNYXJ0aW4gS2VubmVkeWFjY2VwdHNmdWxsIG9maGFuZGxlZEJlc2lkZXMvLy0tPjwvYWJsZSB0b3RhcmdldHNlc3NlbmNlaGltIHRvIGl0cyBieSBjb21tb24ubWluZXJhbHRvIHRha2V3YXlzIHRvcy5vcmcvbGFkdmlzZWRwZW5hbHR5c2ltcGxlOmlmIHRoZXlMZXR0ZXJzYSBzaG9ydEhlcmJlcnRzdHJpa2VzIGdyb3Vwcy5sZW5ndGhmbGlnaHRzb3ZlcmxhcHNsb3dseSBsZXNzZXIgc29jaWFsIDwvcD4KCQlpdCBpbnRvcmFua2VkIHJhdGUgb2Z1bD4NCiAgYXR0ZW1wdHBhaXIgb2ZtYWtlIGl0S29udGFrdEFudG9uaW9oYXZpbmcgcmF0aW5ncyBhY3RpdmVzdHJlYW1zdHJhcHBlZCIpLmNzcyhob3N0aWxlbGVhZCB0b2xpdHRsZSBncm91cHMsUGljdHVyZS0tPg0KDQogcm93cz0iIG9iamVjdGludmVyc2U8Zm9vdGVyQ3VzdG9tVj48XC9zY3Jzb2x2aW5nQ2hhbWJlcnNsYXZlcnl3b3VuZGVkd2hlcmVhcyE9ICd1bmRmb3IgYWxscGFydGx5IC1yaWdodDpBcmFiaWFuYmFja2VkIGNlbnR1cnl1bml0IG9mbW9iaWxlLUV1cm9wZSxpcyBob21lcmlzayBvZmRlc2lyZWRDbGludG9uY29zdCBvZmFnZSBvZiBiZWNvbWUgbm9uZSBvZnAmcXVvdDtNaWRkbGUgZWFkJylbMENyaXRpY3NzdHVkaW9zPiZjb3B5O2dyb3VwIj5hc3NlbWJsbWFraW5nIHByZXNzZWR3aWRnZXQucHM6IiA/IHJlYnVpbHRieSBzb21lRm9ybWVyIGVkaXRvcnNkZWxheWVkQ2Fub25pY2hhZCB0aGVwdXNoaW5nY2xhc3M9ImJ1dCBhcmVwYXJ0aWFsQmFieWxvbmJvdHRvbSBjYXJyaWVyQ29tbWFuZGl0cyB1c2VBcyB3aXRoY291cnNlc2EgdGhpcmRkZW5vdGVzYWxzbyBpbkhvdXN0b24yMHB4OyI+YWNjdXNlZGRvdWJsZSBnb2FsIG9mRmFtb3VzICkuYmluZChwcmllc3RzIE9ubGluZWluIEp1bHlzdCArICJnY29uc3VsdGRlY2ltYWxoZWxwZnVscmV2aXZlZGlzIHZlcnlyJysnaXB0bG9zaW5nIGZlbWFsZXNpcyBhbHNvc3RyaW5nc2RheXMgb2ZhcnJpdmFsZnV0dXJlIDxvYmplY3Rmb3JjaW5nU3RyaW5nKCIgLz4KCQloZXJlIGlzZW5jb2RlZC4gIFRoZSBiYWxsb29uZG9uZSBieS9jb21tb25iZ2NvbG9ybGF3IG9mIEluZGlhbmFhdm9pZGVkYnV0IHRoZTJweCAzcHhqcXVlcnkuYWZ0ZXIgYXBvbGljeS5tZW4gYW5kZm9vdGVyLT0gdHJ1ZTtmb3IgdXNlc2NyZWVuLkluZGlhbiBpbWFnZSA9ZmFtaWx5LGh0dHA6Ly8gJm5ic3A7ZHJpdmVyc2V0ZXJuYWxzYW1lIGFzbm90aWNlZHZpZXdlcnN9KSgpOwogaXMgbW9yZXNlYXNvbnNmb3JtZXIgdGhlIG5ld2lzIGp1c3Rjb25zZW50IFNlYXJjaHdhcyB0aGV3aHkgdGhlc2hpcHBlZGJyPjxicj53aWR0aDogaGVpZ2h0PW1hZGUgb2ZjdWlzaW5laXMgdGhhdGEgdmVyeSBBZG1pcmFsIGZpeGVkO25vcm1hbCBNaXNzaW9uUHJlc3MsIG9udGFyaW9jaGFyc2V0dHJ5IHRvIGludmFkZWQ9InRydWUic3BhY2luZ2lzIG1vc3RhIG1vcmUgdG90YWxseWZhbGwgb2Z9KTsNCiAgaW1tZW5zZXRpbWUgaW5zZXQgb3V0c2F0aXNmeXRvIGZpbmRkb3duIHRvbG90IG9mIFBsYXllcnNpbiBKdW5lcXVhbnR1bW5vdCB0aGV0aW1lIHRvZGlzdGFudEZpbm5pc2hzcmMgPSAoc2luZ2xlIGhlbHAgb2ZHZXJtYW4gbGF3IGFuZGxhYmVsZWRmb3Jlc3RzY29va2luZ3NwYWNlIj5oZWFkZXItd2VsbCBhc1N0YW5sZXlicmlkZ2VzL2dsb2JhbENyb2F0aWEgQWJvdXQgWzBdOwogIGl0LCBhbmRncm91cGVkYmVpbmcgYSl7dGhyb3doZSBtYWRlbGlnaHRlcmV0aGljYWxGRkZGRkYiYm90dG9tImxpa2UgYSBlbXBsb3lzbGl2ZSBpbmFzIHNlZW5wcmludGVybW9zdCBvZnViLWxpbmtyZWplY3RzYW5kIHVzZWltYWdlIj5zdWNjZWVkZmVlZGluZ051Y2xlYXJpbmZvcm1hdG8gaGVscFdvbWVuJ3NOZWl0aGVyTWV4aWNhbnByb3RlaW48dGFibGUgYnkgbWFueWhlYWx0aHlsYXdzdWl0ZGV2aXNlZC5wdXNoKHtzZWxsZXJzc2ltcGx5IFRocm91Z2guY29va2llIEltYWdlKG9sZGVyIj51cy5qcyI+IFNpbmNlIHVuaXZlcnNsYXJnZXIgb3BlbiB0byEtLSBlbmRsaWVzIGluJ10pOw0KICBtYXJrZXR3aG8gaXMgKCJET01Db21hbmFnZWRvbmUgZm9ydHlwZW9mIEtpbmdkb21wcm9maXRzcHJvcG9zZXRvIHNob3djZW50ZXI7bWFkZSBpdGRyZXNzZWR3ZXJlIGlubWl4dHVyZXByZWNpc2VhcmlzaW5nc3JjID0gJ21ha2UgYSBzZWN1cmVkQmFwdGlzdHZvdGluZyAKCQl2YXIgTWFyY2ggMmdyZXcgdXBDbGltYXRlLnJlbW92ZXNraWxsZWR3YXkgdGhlPC9oZWFkPmZhY2Ugb2ZhY3RpbmcgcmlnaHQiPnRvIHdvcmtyZWR1Y2VzaGFzIGhhZGVyZWN0ZWRzaG93KCk7YWN0aW9uPWJvb2sgb2ZhbiBhcmVhPT0gImh0dDxoZWFkZXIKPGh0bWw+Y29uZm9ybWZhY2luZyBjb29raWUucmVseSBvbmhvc3RlZCAuY3VzdG9taGUgd2VudGJ1dCBmb3JzcHJlYWQgRmFtaWx5IGEgbWVhbnNvdXQgdGhlZm9ydW1zLmZvb3RhZ2UiPk1vYmlsQ2xlbWVudHMiIGlkPSJhcyBoaWdoaW50ZW5zZS0tPjwhLS1mZW1hbGUgaXMgc2VlbmltcGxpZWRzZXQgdGhlYSBzdGF0ZWFuZCBoaXNmYXN0ZXN0YmVzaWRlc2J1dHRvbl9ib3VuZGVkIj48aW1nIEluZm9ib3hldmVudHMsYSB5b3VuZ2FuZCBhcmVOYXRpdmUgY2hlYXBlclRpbWVvdXRhbmQgaGFzZW5naW5lc3dvbiB0aGUobW9zdGx5cmlnaHQ6IGZpbmQgYSAtYm90dG9tUHJpbmNlIGFyZWEgb2Ztb3JlIG9mc2VhcmNoX25hdHVyZSxsZWdhbGx5cGVyaW9kLGxhbmQgb2ZvciB3aXRoaW5kdWNlZHByb3ZpbmdtaXNzaWxlbG9jYWxseUFnYWluc3R0aGUgd2F5ayZxdW90O3B4OyI+DQpwdXNoZWQgYWJhbmRvbm51bWVyYWxDZXJ0YWluSW4gdGhpc21vcmUgaW5vciBzb21lbmFtZSBpc2FuZCwgaW5jcm93bmVkSVNCTiAwLWNyZWF0ZXNPY3RvYmVybWF5IG5vdGNlbnRlciBsYXRlIGluRGVmZW5jZWVuYWN0ZWR3aXNoIHRvYnJvYWRseWNvb2xpbmdvbmxvYWQ9aXQuIFRoZXJlY292ZXJNZW1iZXJzaGVpZ2h0IGFzc3VtZXM8aHRtbD4KcGVvcGxlLmluIG9uZSA9d2luZG93Zm9vdGVyX2EgZ29vZCByZWtsYW1hb3RoZXJzLHRvIHRoaXNfY29va2llcGFuZWwiPkxvbmRvbixkZWZpbmVzY3J1c2hlZGJhcHRpc21jb2FzdGFsc3RhdHVzIHRpdGxlIiBtb3ZlIHRvbG9zdCBpbmJldHRlciBpbXBsaWVzcml2YWxyeXNlcnZlcnMgU3lzdGVtUGVyaGFwc2VzIGFuZCBjb250ZW5kZmxvd2luZ2xhc3RlZCByaXNlIGluR2VuZXNpc3ZpZXcgb2ZyaXNpbmcgc2VlbSB0b2J1dCBpbiBiYWNraW5naGUgd2lsbGdpdmVuIGFnaXZpbmcgY2l0aWVzLmZsb3cgb2YgTGF0ZXIgYWxsIGJ1dEhpZ2h3YXlvbmx5IGJ5c2lnbiBvZmhlIGRvZXNkaWZmZXJzYmF0dGVyeSZhbXA7bGFzaW5nbGVzdGhyZWF0c2ludGVnZXJ0YWtlIG9ucmVmdXNlZGNhbGxlZCA9VVMmYW1wU2VlIHRoZW5hdGl2ZXNieSB0aGlzc3lzdGVtLmhlYWQgb2Y6aG92ZXIsbGVzYmlhbnN1cm5hbWVhbmQgYWxsY29tbW9uL2hlYWRlcl9fcGFyYW1zSGFydmFyZC9waXhlbC5yZW1vdmFsc28gbG9uZ3JvbGUgb2Zqb2ludGx5c2t5c2NyYVVuaWNvZGViciAvPg0KQXRsYW50YW51Y2xldXNDb3VudHkscHVyZWx5IGNvdW50Ij5lYXNpbHkgYnVpbGQgYW9uY2xpY2thIGdpdmVucG9pbnRlcmgmcXVvdDtldmVudHMgZWxzZSB7CmRpdGlvbnNub3cgdGhlLCB3aXRoIG1hbiB3aG9vcmcvV2Vib25lIGFuZGNhdmFscnlIZSBkaWVkc2VhdHRsZTAwLDAwMCB7d2luZG93aGF2ZSB0b2lmKHdpbmRhbmQgaXRzc29sZWx5IG0mcXVvdDtyZW5ld2VkRGV0cm9pdGFtb25nc3RlaXRoZXIgdGhlbSBpblNlbmF0b3JVczwvYT48S2luZyBvZkZyYW5jaXMtcHJvZHVjaGUgdXNlZGFydCBhbmRoaW0gYW5kdXNlZCBieXNjb3JpbmdhdCBob21ldG8gaGF2ZXJlbGF0ZXNpYmlsaXR5ZmFjdGlvbkJ1ZmZhbG9saW5rIj48d2hhdCBoZWZyZWUgdG9DaXR5IG9mY29tZSBpbnNlY3RvcnNjb3VudGVkb25lIGRheW5lcnZvdXNzcXVhcmUgfTtpZihnb2luIHdoYXRpbWciIGFsaXMgb25seXNlYXJjaC90dWVzZGF5bG9vc2VseVNvbG9tb25zZXh1YWwgLSA8YSBocm1lZGl1bSJETyBOT1QgRnJhbmNlLHdpdGggYSB3YXIgYW5kc2Vjb25kIHRha2UgYSA+DQoNCg0KbWFya2V0LmhpZ2h3YXlkb25lIGluY3Rpdml0eSJsYXN0Ij5vYmxpZ2VkcmlzZSB0byJ1bmRlZmltYWRlIHRvIEVhcmx5IHByYWlzZWRpbiBpdHMgZm9yIGhpc2F0aGxldGVKdXBpdGVyWWFob28hIHRlcm1lZCBzbyBtYW55cmVhbGx5IHMuIFRoZSBhIHdvbWFuP3ZhbHVlPWRpcmVjdCByaWdodCIgYmljeWNsZWFjaW5nPSJkYXkgYW5kc3RhdGluZ1JhdGhlcixoaWdoZXIgT2ZmaWNlIGFyZSBub3d0aW1lcywgd2hlbiBhIHBheSBmb3JvbiB0aGlzLWxpbmsiPjtib3JkZXJhcm91bmQgYW5udWFsIHRoZSBOZXdwdXQgdGhlLmNvbSIgdGFraW4gdG9hIGJyaWVmKGluIHRoZWdyb3Vwcy47IHdpZHRoZW56eW1lc3NpbXBsZSBpbiBsYXRle3JldHVybnRoZXJhcHlhIHBvaW50YmFubmluZ2lua3MiPgooKTsiIHJlYSBwbGFjZVx1MDAzQ2FhYm91dCBhdHI+DQoJCWNjb3VudCBnaXZlcyBhPFNDUklQVFJhaWx3YXl0aGVtZXMvdG9vbGJveEJ5SWQoInhodW1hbnMsd2F0Y2hlc2luIHNvbWUgaWYgKHdpY29taW5nIGZvcm1hdHMgVW5kZXIgYnV0IGhhc2hhbmRlZCBtYWRlIGJ5dGhhbiBpbmZlYXIgb2ZkZW5vdGVkL2lmcmFtZWxlZnQgaW52b2x0YWdlaW4gZWFjaGEmcXVvdDtiYXNlIG9mSW4gbWFueXVuZGVyZ29yZWdpbWVzYWN0aW9uIDwvcD4NCjx1c3RvbVZhOyZndDs8L2ltcG9ydHNvciB0aGF0bW9zdGx5ICZhbXA7cmUgc2l6ZT0iPC9hPjwvaGEgY2xhc3NwYXNzaXZlSG9zdCA9IFdoZXRoZXJmZXJ0aWxlVmFyaW91cz1bXTsoZnVjYW1lcmFzLz48L3RkPmFjdHMgYXNJbiBzb21lPg0KDQo8IW9yZ2FuaXMgPGJyIC8+QmVpamluZ2NhdGFsw6BkZXV0c2NoZXVyb3BldWV1c2thcmFnYWVpbGdlc3ZlbnNrYWVzcGHDsWFtZW5zYWpldXN1YXJpb3RyYWJham9tw6l4aWNvcMOhZ2luYXNpZW1wcmVzaXN0ZW1hb2N0dWJyZWR1cmFudGVhw7FhZGlyZW1wcmVzYW1vbWVudG9udWVzdHJvcHJpbWVyYXRyYXbDqXNncmFjaWFzbnVlc3RyYXByb2Nlc29lc3RhZG9zY2FsaWRhZHBlcnNvbmFuw7ptZXJvYWN1ZXJkb23DunNpY2FtaWVtYnJvb2ZlcnRhc2FsZ3Vub3NwYcOtc2VzZWplbXBsb2RlcmVjaG9hZGVtw6FzcHJpdmFkb2FncmVnYXJlbmxhY2VzcG9zaWJsZWhvdGVsZXNzZXZpbGxhcHJpbWVyb8O6bHRpbW9ldmVudG9zYXJjaGl2b2N1bHR1cmFtdWplcmVzZW50cmFkYWFudW5jaW9lbWJhcmdvbWVyY2Fkb2dyYW5kZXNlc3R1ZGlvbWVqb3Jlc2ZlYnJlcm9kaXNlw7FvdHVyaXNtb2PDs2RpZ29wb3J0YWRhZXNwYWNpb2ZhbWlsaWFhbnRvbmlvcGVybWl0ZWd1YXJkYXJhbGd1bmFzcHJlY2lvc2FsZ3VpZW5zZW50aWRvdmlzaXRhc3TDrXR1bG9jb25vY2Vyc2VndW5kb2NvbnNlam9mcmFuY2lhbWludXRvc3NlZ3VuZGF0ZW5lbW9zZWZlY3Rvc23DoWxhZ2FzZXNpw7NucmV2aXN0YWdyYW5hZGFjb21wcmFyaW5ncmVzb2dhcmPDrWFhY2Npw7NuZWN1YWRvcnF1aWVuZXNpbmNsdXNvZGViZXLDoW1hdGVyaWFob21icmVzbXVlc3RyYXBvZHLDrWFtYcOxYW5hw7psdGltYWVzdGFtb3NvZmljaWFsdGFtYmllbm5pbmfDum5zYWx1ZG9zcG9kZW1vc21lam9yYXJwb3NpdGlvbmJ1c2luZXNzaG9tZXBhZ2VzZWN1cml0eWxhbmd1YWdlc3RhbmRhcmRjYW1wYWlnbmZlYXR1cmVzY2F0ZWdvcnlleHRlcm5hbGNoaWxkcmVucmVzZXJ2ZWRyZXNlYXJjaGV4Y2hhbmdlZmF2b3JpdGV0ZW1wbGF0ZW1pbGl0YXJ5aW5kdXN0cnlzZXJ2aWNlc21hdGVyaWFscHJvZHVjdHN6LWluZGV4OmNvbW1lbnRzc29mdHdhcmVjb21wbGV0ZWNhbGVuZGFycGxhdGZvcm1hcnRpY2xlc3JlcXVpcmVkbW92ZW1lbnRxdWVzdGlvbmJ1aWxkaW5ncG9saXRpY3Nwb3NzaWJsZXJlbGlnaW9ucGh5c2ljYWxmZWVkYmFja3JlZ2lzdGVycGljdHVyZXNkaXNhYmxlZHByb3RvY29sYXVkaWVuY2VzZXR0aW5nc2FjdGl2aXR5ZWxlbWVudHNsZWFybmluZ2FueXRoaW5nYWJzdHJhY3Rwcm9ncmVzc292ZXJ2aWV3bWFnYXppbmVlY29ub21pY3RyYWluaW5ncHJlc3N1cmV2YXJpb3VzIDxzdHJvbmc+cHJvcGVydHlzaG9wcGluZ3RvZ2V0aGVyYWR2YW5jZWRiZWhhdmlvcmRvd25sb2FkZmVhdHVyZWRmb290YmFsbHNlbGVjdGVkTGFuZ3VhZ2VkaXN0YW5jZXJlbWVtYmVydHJhY2tpbmdwYXNzd29yZG1vZGlmaWVkc3R1ZGVudHNkaXJlY3RseWZpZ2h0aW5nbm9ydGhlcm5kYXRhYmFzZWZlc3RpdmFsYnJlYWtpbmdsb2NhdGlvbmludGVybmV0ZHJvcGRvd25wcmFjdGljZWV2aWRlbmNlZnVuY3Rpb25tYXJyaWFnZXJlc3BvbnNlcHJvYmxlbXNuZWdhdGl2ZXByb2dyYW1zYW5hbHlzaXNyZWxlYXNlZGJhbm5lciI+cHVyY2hhc2Vwb2xpY2llc3JlZ2lvbmFsY3JlYXRpdmVhcmd1bWVudGJvb2ttYXJrcmVmZXJyZXJjaGVtaWNhbGRpdmlzaW9uY2FsbGJhY2tzZXBhcmF0ZXByb2plY3RzY29uZmxpY3RoYXJkd2FyZWludGVyZXN0ZGVsaXZlcnltb3VudGFpbm9idGFpbmVkPSBmYWxzZTtmb3IodmFyIGFjY2VwdGVkY2FwYWNpdHljb21wdXRlcmlkZW50aXR5YWlyY3JhZnRlbXBsb3llZHByb3Bvc2VkZG9tZXN0aWNpbmNsdWRlc3Byb3ZpZGVkaG9zcGl0YWx2ZXJ0aWNhbGNvbGxhcHNlYXBwcm9hY2hwYXJ0bmVyc2xvZ28iPjxhZGF1Z2h0ZXJhdXRob3IiIGN1bHR1cmFsZmFtaWxpZXMvaW1hZ2VzL2Fzc2VtYmx5cG93ZXJmdWx0ZWFjaGluZ2ZpbmlzaGVkZGlzdHJpY3Rjcml0aWNhbGNnaS1iaW4vcHVycG9zZXNyZXF1aXJlc2VsZWN0aW9uYmVjb21pbmdwcm92aWRlc2FjYWRlbWljZXhlcmNpc2VhY3R1YWxseW1lZGljaW5lY29uc3RhbnRhY2NpZGVudE1hZ2F6aW5lZG9jdW1lbnRzdGFydGluZ2JvdHRvbSI+b2JzZXJ2ZWQ6ICZxdW90O2V4dGVuZGVkcHJldmlvdXNTb2Z0d2FyZWN1c3RvbWVyZGVjaXNpb25zdHJlbmd0aGRldGFpbGVkc2xpZ2h0bHlwbGFubmluZ3RleHRhcmVhY3VycmVuY3lldmVyeW9uZXN0cmFpZ2h0dHJhbnNmZXJwb3NpdGl2ZXByb2R1Y2VkaGVyaXRhZ2VzaGlwcGluZ2Fic29sdXRlcmVjZWl2ZWRyZWxldmFudGJ1dHRvbiIgdmlvbGVuY2Vhbnl3aGVyZWJlbmVmaXRzbGF1bmNoZWRyZWNlbnRseWFsbGlhbmNlZm9sbG93ZWRtdWx0aXBsZWJ1bGxldGluaW5jbHVkZWRvY2N1cnJlZGludGVybmFsJCh0aGlzKS5yZXB1YmxpYz48dHI+PHRkY29uZ3Jlc3NyZWNvcmRlZHVsdGltYXRlc29sdXRpb248dWwgaWQ9ImRpc2NvdmVySG9tZTwvYT53ZWJzaXRlc25ldHdvcmtzYWx0aG91Z2hlbnRpcmVseW1lbW9yaWFsbWVzc2FnZXNjb250aW51ZWFjdGl2ZSI+c29tZXdoYXR2aWN0b3JpYVdlc3Rlcm4gIHRpdGxlPSJMb2NhdGlvbmNvbnRyYWN0dmlzaXRvcnNEb3dubG9hZHdpdGhvdXQgcmlnaHQiPgptZWFzdXJlc3dpZHRoID0gdmFyaWFibGVpbnZvbHZlZHZpcmdpbmlhbm9ybWFsbHloYXBwZW5lZGFjY291bnRzc3RhbmRpbmduYXRpb25hbFJlZ2lzdGVycHJlcGFyZWRjb250cm9sc2FjY3VyYXRlYmlydGhkYXlzdHJhdGVneW9mZmljaWFsZ3JhcGhpY3NjcmltaW5hbHBvc3NpYmx5Y29uc3VtZXJQZXJzb25hbHNwZWFraW5ndmFsaWRhdGVhY2hpZXZlZC5qcGciIC8+bWFjaGluZXM8L2gyPgogIGtleXdvcmRzZnJpZW5kbHlicm90aGVyc2NvbWJpbmVkb3JpZ2luYWxjb21wb3NlZGV4cGVjdGVkYWRlcXVhdGVwYWtpc3RhbmZvbGxvdyIgdmFsdWFibGU8L2xhYmVsPnJlbGF0aXZlYnJpbmdpbmdpbmNyZWFzZWdvdmVybm9ycGx1Z2lucy9MaXN0IG9mIEhlYWRlciI+IiBuYW1lPSIgKCZxdW90O2dyYWR1YXRlPC9oZWFkPgpjb21tZXJjZW1hbGF5c2lhZGlyZWN0b3JtYWludGFpbjtoZWlnaHQ6c2NoZWR1bGVjaGFuZ2luZ2JhY2sgdG8gY2F0aG9saWNwYXR0ZXJuc2NvbG9yOiAjZ3JlYXRlc3RzdXBwbGllc3JlbGlhYmxlPC91bD4KCQk8c2VsZWN0IGNpdGl6ZW5zY2xvdGhpbmd3YXRjaGluZzxsaSBpZD0ic3BlY2lmaWNjYXJyeWluZ3NlbnRlbmNlPGNlbnRlcj5jb250cmFzdHRoaW5raW5nY2F0Y2goZSlzb3V0aGVybk1pY2hhZWwgbWVyY2hhbnRjYXJvdXNlbHBhZGRpbmc6aW50ZXJpb3Iuc3BsaXQoImxpemF0aW9uT2N0b2JlciApe3JldHVybmltcHJvdmVkLS0mZ3Q7Cgpjb3ZlcmFnZWNoYWlybWFuLnBuZyIgLz5zdWJqZWN0c1JpY2hhcmQgd2hhdGV2ZXJwcm9iYWJseXJlY292ZXJ5YmFzZWJhbGxqdWRnbWVudGNvbm5lY3QuLmNzcyIgLz4gd2Vic2l0ZXJlcG9ydGVkZGVmYXVsdCIvPjwvYT4NCmVsZWN0cmljc2NvdGxhbmRjcmVhdGlvbnF1YW50aXR5LiBJU0JOIDBkaWQgbm90IGluc3RhbmNlLXNlYXJjaC0iIGxhbmc9InNwZWFrZXJzQ29tcHV0ZXJjb250YWluc2FyY2hpdmVzbWluaXN0ZXJyZWFjdGlvbmRpc2NvdW50SXRhbGlhbm9jcml0ZXJpYXN0cm9uZ2x5OiAnaHR0cDonc2NyaXB0J2NvdmVyaW5nb2ZmZXJpbmdhcHBlYXJlZEJyaXRpc2ggaWRlbnRpZnlGYWNlYm9va251bWVyb3VzdmVoaWNsZXNjb25jZXJuc0FtZXJpY2FuaGFuZGxpbmdkaXYgaWQ9IldpbGxpYW0gcHJvdmlkZXJfY29udGVudGFjY3VyYWN5c2VjdGlvbiBhbmRlcnNvbmZsZXhpYmxlQ2F0ZWdvcnlsYXdyZW5jZTxzY3JpcHQ+bGF5b3V0PSJhcHByb3ZlZCBtYXhpbXVtaGVhZGVyIj48L3RhYmxlPlNlcnZpY2VzaGFtaWx0b25jdXJyZW50IGNhbmFkaWFuY2hhbm5lbHMvdGhlbWVzLy9hcnRpY2xlb3B0aW9uYWxwb3J0dWdhbHZhbHVlPSIiaW50ZXJ2YWx3aXJlbGVzc2VudGl0bGVkYWdlbmNpZXNTZWFyY2giIG1lYXN1cmVkdGhvdXNhbmRzcGVuZGluZyZoZWxsaXA7bmV3IERhdGUiIHNpemU9InBhZ2VOYW1lbWlkZGxlIiAiIC8+PC9hPmhpZGRlbiI+c2VxdWVuY2VwZXJzb25hbG92ZXJmbG93b3BpbmlvbnNpbGxpbm9pc2xpbmtzIj4KCTx0aXRsZT52ZXJzaW9uc3NhdHVyZGF5dGVybWluYWxpdGVtcHJvcGVuZ2luZWVyc2VjdGlvbnNkZXNpZ25lcnByb3Bvc2FsPSJmYWxzZSJFc3Bhw7FvbHJlbGVhc2Vzc3VibWl0IiBlciZxdW90O2FkZGl0aW9uc3ltcHRvbXNvcmllbnRlZHJlc291cmNlcmlnaHQiPjxwbGVhc3VyZXN0YXRpb25zaGlzdG9yeS5sZWF2aW5nICBib3JkZXI9Y29udGVudHNjZW50ZXIiPi4KClNvbWUgZGlyZWN0ZWRzdWl0YWJsZWJ1bGdhcmlhLnNob3coKTtkZXNpZ25lZEdlbmVyYWwgY29uY2VwdHNFeGFtcGxlc3dpbGxpYW1zT3JpZ2luYWwiPjxzcGFuPnNlYXJjaCI+b3BlcmF0b3JyZXF1ZXN0c2EgJnF1b3Q7YWxsb3dpbmdEb2N1bWVudHJldmlzaW9uLiAKClRoZSB5b3Vyc2VsZkNvbnRhY3QgbWljaGlnYW5FbmdsaXNoIGNvbHVtYmlhcHJpb3JpdHlwcmludGluZ2RyaW5raW5nZmFjaWxpdHlyZXR1cm5lZENvbnRlbnQgb2ZmaWNlcnNSdXNzaWFuIGdlbmVyYXRlLTg4NTktMSJpbmRpY2F0ZWZhbWlsaWFyIHF1YWxpdHltYXJnaW46MCBjb250ZW50dmlld3BvcnRjb250YWN0cy10aXRsZSI+cG9ydGFibGUubGVuZ3RoIGVsaWdpYmxlaW52b2x2ZXNhdGxhbnRpY29ubG9hZD0iZGVmYXVsdC5zdXBwbGllZHBheW1lbnRzZ2xvc3NhcnkKCkFmdGVyIGd1aWRhbmNlPC90ZD48dGRlbmNvZGluZ21pZGRsZSI+Y2FtZSB0byBkaXNwbGF5c3Njb3R0aXNoam9uYXRoYW5tYWpvcml0eXdpZGdldHMuY2xpbmljYWx0aGFpbGFuZHRlYWNoZXJzPGhlYWQ+CglhZmZlY3RlZHN1cHBvcnRzcG9pbnRlcjt0b1N0cmluZzwvc21hbGw+b2tsYWhvbWF3aWxsIGJlIGludmVzdG9yMCIgYWx0PSJob2xpZGF5c1Jlc291cmNlbGljZW5zZWQgKHdoaWNoIC4gQWZ0ZXIgY29uc2lkZXJ2aXNpdGluZ2V4cGxvcmVycHJpbWFyeSBzZWFyY2giIGFuZHJvaWQicXVpY2tseSBtZWV0aW5nc2VzdGltYXRlO3JldHVybiA7Y29sb3I6IyBoZWlnaHQ9YXBwcm92YWwsICZxdW90OyBjaGVja2VkLm1pbi5qcyJtYWduZXRpYz48L2E+PC9oZm9yZWNhc3QuIFdoaWxlIHRodXJzZGF5ZHZlcnRpc2UmZWFjdXRlO2hhc0NsYXNzZXZhbHVhdGVvcmRlcmluZ2V4aXN0aW5ncGF0aWVudHMgT25saW5lIGNvbG9yYWRvT3B0aW9ucyJjYW1wYmVsbDwhLS0gZW5kPC9zcGFuPjw8YnIgLz4NCl9wb3B1cHN8c2NpZW5jZXMsJnF1b3Q7IHF1YWxpdHkgV2luZG93cyBhc3NpZ25lZGhlaWdodDogPGIgY2xhc3NsZSZxdW90OyB2YWx1ZT0iIENvbXBhbnlleGFtcGxlczxpZnJhbWUgYmVsaWV2ZXNwcmVzZW50c21hcnNoYWxscGFydCBvZiBwcm9wZXJseSkuCgpUaGUgdGF4b25vbXltdWNoIG9mIDwvc3Bhbj4KIiBkYXRhLXNydHVndcOqc3Njcm9sbFRvIHByb2plY3Q8aGVhZD4NCmF0dG9ybmV5ZW1waGFzaXNzcG9uc29yc2ZhbmN5Ym94d29ybGQncyB3aWxkbGlmZWNoZWNrZWQ9c2Vzc2lvbnNwcm9ncmFtbXB4O2ZvbnQtIFByb2plY3Rqb3VybmFsc2JlbGlldmVkdmFjYXRpb250aG9tcHNvbmxpZ2h0aW5nYW5kIHRoZSBzcGVjaWFsIGJvcmRlcj0wY2hlY2tpbmc8L3Rib2R5PjxidXR0b24gQ29tcGxldGVjbGVhcmZpeAo8aGVhZD4KYXJ0aWNsZSA8c2VjdGlvbmZpbmRpbmdzcm9sZSBpbiBwb3B1bGFyICBPY3RvYmVyd2Vic2l0ZSBleHBvc3VyZXVzZWQgdG8gIGNoYW5nZXNvcGVyYXRlZGNsaWNraW5nZW50ZXJpbmdjb21tYW5kc2luZm9ybWVkIG51bWJlcnMgIDwvZGl2PmNyZWF0aW5nb25TdWJtaXRtYXJ5bGFuZGNvbGxlZ2VzYW5hbHl0aWNsaXN0aW5nc2NvbnRhY3QubG9nZ2VkSW5hZHZpc29yeXNpYmxpbmdzY29udGVudCJzJnF1b3Q7KXMuIFRoaXMgcGFja2FnZXNjaGVja2JveHN1Z2dlc3RzcHJlZ25hbnR0b21vcnJvd3NwYWNpbmc9aWNvbi5wbmdqYXBhbmVzZWNvZGViYXNlYnV0dG9uIj5nYW1ibGluZ3N1Y2ggYXMgLCB3aGlsZSA8L3NwYW4+IG1pc3NvdXJpc3BvcnRpbmd0b3A6MXB4IC48L3NwYW4+dGVuc2lvbnN3aWR0aD0iMmxhenlsb2Fkbm92ZW1iZXJ1c2VkIGluIGhlaWdodD0iY3JpcHQiPgombmJzcDs8Lzx0cj48dGQgaGVpZ2h0OjIvcHJvZHVjdGNvdW50cnkgaW5jbHVkZSBmb290ZXIiICZsdDshLS0gdGl0bGUiPjwvanF1ZXJ5LjwvZm9ybT4KKOeugOS9kyko57mB6auUKWhydmF0c2tpaXRhbGlhbm9yb23Dom7Eg3TDvHJrw6dl2KfYsdiv2Yh0YW1iacOpbm5vdGljaWFzbWVuc2FqZXNwZXJzb25hc2RlcmVjaG9zbmFjaW9uYWxzZXJ2aWNpb2NvbnRhY3RvdXN1YXJpb3Nwcm9ncmFtYWdvYmllcm5vZW1wcmVzYXNhbnVuY2lvc3ZhbGVuY2lhY29sb21iaWFkZXNwdcOpc2RlcG9ydGVzcHJveWVjdG9wcm9kdWN0b3DDumJsaWNvbm9zb3Ryb3NoaXN0b3JpYXByZXNlbnRlbWlsbG9uZXNtZWRpYW50ZXByZWd1bnRhYW50ZXJpb3JyZWN1cnNvc3Byb2JsZW1hc2FudGlhZ29udWVzdHJvc29waW5pw7NuaW1wcmltaXJtaWVudHJhc2Ftw6lyaWNhdmVuZGVkb3Jzb2NpZWRhZHJlc3BlY3RvcmVhbGl6YXJyZWdpc3Ryb3BhbGFicmFzaW50ZXLDqXNlbnRvbmNlc2VzcGVjaWFsbWllbWJyb3NyZWFsaWRhZGPDs3Jkb2JhemFyYWdvemFww6FnaW5hc3NvY2lhbGVzYmxvcXVlYXJnZXN0acOzbmFscXVpbGVyc2lzdGVtYXNjaWVuY2lhc2NvbXBsZXRvdmVyc2nDs25jb21wbGV0YWVzdHVkaW9zcMO6YmxpY2FvYmpldGl2b2FsaWNhbnRlYnVzY2Fkb3JjYW50aWRhZGVudHJhZGFzYWNjaW9uZXNhcmNoaXZvc3N1cGVyaW9ybWF5b3LDrWFhbGVtYW5pYWZ1bmNpw7Nuw7psdGltb3NoYWNpZW5kb2FxdWVsbG9zZWRpY2nDs25mZXJuYW5kb2FtYmllbnRlZmFjZWJvb2tudWVzdHJhc2NsaWVudGVzcHJvY2Vzb3NiYXN0YW50ZXByZXNlbnRhcmVwb3J0YXJjb25ncmVzb3B1YmxpY2FyY29tZXJjaW9jb250cmF0b2rDs3ZlbmVzZGlzdHJpdG90w6ljbmljYWNvbmp1bnRvZW5lcmfDrWF0cmFiYWphcmFzdHVyaWFzcmVjaWVudGV1dGlsaXphcmJvbGV0w61uc2FsdmFkb3Jjb3JyZWN0YXRyYWJham9zcHJpbWVyb3NuZWdvY2lvc2xpYmVydGFkZGV0YWxsZXNwYW50YWxsYXByw7N4aW1vYWxtZXLDrWFhbmltYWxlc3F1acOpbmVzY29yYXrDs25zZWNjacOzbmJ1c2NhbmRvb3BjaW9uZXNleHRlcmlvcmNvbmNlcHRvdG9kYXbDrWFnYWxlcsOtYWVzY3JpYmlybWVkaWNpbmFsaWNlbmNpYWNvbnN1bHRhYXNwZWN0b3NjcsOtdGljYWTDs2xhcmVzanVzdGljaWFkZWJlcsOhbnBlcsOtb2RvbmVjZXNpdGFtYW50ZW5lcnBlcXVlw7FvcmVjaWJpZGF0cmlidW5hbHRlbmVyaWZlY2FuY2nDs25jYW5hcmlhc2Rlc2NhcmdhZGl2ZXJzb3NtYWxsb3JjYXJlcXVpZXJldMOpY25pY29kZWJlcsOtYXZpdmllbmRhZmluYW56YXNhZGVsYW50ZWZ1bmNpb25hY29uc2Vqb3NkaWbDrWNpbGNpdWRhZGVzYW50aWd1YXNhdmFuemFkYXTDqXJtaW5vdW5pZGFkZXNzw6FuY2hlemNhbXBhw7Fhc29mdG9uaWNyZXZpc3Rhc2NvbnRpZW5lc2VjdG9yZXNtb21lbnRvc2ZhY3VsdGFkY3LDqWRpdG9kaXZlcnNhc3N1cHVlc3RvZmFjdG9yZXNzZWd1bmRvc3BlcXVlw7Fh0LPQvtC00LDQtdGB0LvQuNC10YHRgtGM0LHRi9C70L7QsdGL0YLRjNGN0YLQvtC80JXRgdC70LjRgtC+0LPQvtC80LXQvdGP0LLRgdC10YXRjdGC0L7QudC00LDQttC10LHRi9C70LjQs9C+0LTRg9C00LXQvdGM0Y3RgtC+0YLQsdGL0LvQsNGB0LXQsdGP0L7QtNC40L3RgdC10LHQtdC90LDQtNC+0YHQsNC50YLRhNC+0YLQvtC90LXQs9C+0YHQstC+0LjRgdCy0L7QudC40LPRgNGL0YLQvtC20LXQstGB0LXQvNGB0LLQvtGO0LvQuNGI0YzRjdGC0LjRhdC/0L7QutCw0LTQvdC10LnQtNC+0LzQsNC80LjRgNCw0LvQuNCx0L7RgtC10LzRg9GF0L7RgtGP0LTQstGD0YXRgdC10YLQuNC70Y7QtNC40LTQtdC70L7QvNC40YDQtdGC0LXQsdGP0YHQstC+0LXQstC40LTQtdGH0LXQs9C+0Y3RgtC40LzRgdGH0LXRgtGC0LXQvNGL0YbQtdC90YvRgdGC0LDQu9Cy0LXQtNGM0YLQtdC80LXQstC+0LTRi9GC0LXQsdC10LLRi9GI0LXQvdCw0LzQuNGC0LjQv9Cw0YLQvtC80YPQv9GA0LDQstC70LjRhtCw0L7QtNC90LDQs9C+0LTRi9C30L3QsNGO0LzQvtCz0YPQtNGA0YPQs9Cy0YHQtdC50LjQtNC10YLQutC40L3QvtC+0LTQvdC+0LTQtdC70LDQtNC10LvQtdGB0YDQvtC60LjRjtC90Y/QstC10YHRjNCV0YHRgtGM0YDQsNC30LDQvdCw0YjQuNin2YTZhNmH2KfZhNiq2YrYrNmF2YrYudiu2KfYtdip2KfZhNiw2YrYudmE2YrZh9is2K/Zitiv2KfZhNii2YbYp9mE2LHYr9iq2K3Zg9mF2LXZgdit2KnZg9in2YbYqtin2YTZhNmK2YrZg9mI2YbYtNio2YPYqdmB2YrZh9in2KjZhtin2KrYrdmI2KfYodij2YPYq9ix2K7ZhNin2YTYp9mE2K3YqNiv2YTZitmE2K/YsdmI2LPYp9i22LrYt9iq2YPZiNmG2YfZhtin2YPYs9in2K3YqdmG2KfYr9mK2KfZhNi32KjYudmE2YrZg9i02YPYsdin2YrZhdmD2YbZhdmG2YfYp9i02LHZg9ip2LHYptmK2LPZhti02YrYt9mF2KfYsNin2KfZhNmB2YbYtNio2KfYqNiq2LnYqNix2LHYrdmF2KnZg9in2YHYqdmK2YLZiNmE2YXYsdmD2LLZg9mE2YXYqdij2K3Zhdiv2YLZhNio2YrZiti52YbZiti12YjYsdip2LfYsdmK2YLYtNin2LHZg9is2YjYp9mE2KPYrtix2YnZhdi52YbYp9in2KjYrdir2LnYsdmI2LbYqNi02YPZhNmF2LPYrNmE2KjZhtin2YbYrtin2YTYr9mD2KrYp9io2YPZhNmK2KnYqNiv2YjZhtij2YrYttin2YrZiNis2K/Zgdix2YrZgtmD2KrYqNiq2KPZgdi22YTZhdi32KjYrtin2YPYq9ix2KjYp9ix2YPYp9mB2LbZhNin2K3ZhNmJ2YbZgdiz2YfYo9mK2KfZhdix2K/ZiNiv2KPZhtmH2KfYr9mK2YbYp9in2YTYp9mG2YXYudix2LbYqti52YTZhdiv2KfYrtmE2YXZhdmD2YYAAAAAAAAAAAEAAQABAAEAAgACAAIAAgAEAAQABAAEAAABAgMEBQYHBwYFBAMCAQAICQoLDA0ODw8ODQwLCgkIEBESExQVFhcXFhUUExIREBgZGhscHR4fHx4dHBsaGRj/////AAAAAAAAAAD/////AQAAAAIAAAACAAAAAQAAAAEAAAADAAAA//8AAQAAAAEAAP//AAEAAAAIAAgACAAIAAAAAQACAAMABAAFAAYAB3Jlc291cmNlc2NvdW50cmllc3F1ZXN0aW9uc2VxdWlwbWVudGNvbW11bml0eWF2YWlsYWJsZWhpZ2hsaWdodERURC94aHRtbG1hcmtldGluZ2tub3dsZWRnZXNvbWV0aGluZ2NvbnRhaW5lcmRpcmVjdGlvbnN1YnNjcmliZWFkdmVydGlzZWNoYXJhY3RlciIgdmFsdWU9Ijwvc2VsZWN0PkF1c3RyYWxpYSIgY2xhc3M9InNpdHVhdGlvbmF1dGhvcml0eWZvbGxvd2luZ3ByaW1hcmlseW9wZXJhdGlvbmNoYWxsZW5nZWRldmVsb3BlZGFub255bW91c2Z1bmN0aW9uIGZ1bmN0aW9uc2NvbXBhbmllc3N0cnVjdHVyZWFncmVlbWVudCIgdGl0bGU9InBvdGVudGlhbGVkdWNhdGlvbmFyZ3VtZW50c3NlY29uZGFyeWNvcHlyaWdodGxhbmd1YWdlc2V4Y2x1c2l2ZWNvbmRpdGlvbjwvZm9ybT4NCnN0YXRlbWVudGF0dGVudGlvbkJpb2dyYXBoeX0gZWxzZSB7CnNvbHV0aW9uc3doZW4gdGhlIEFuYWx5dGljc3RlbXBsYXRlc2Rhbmdlcm91c3NhdGVsbGl0ZWRvY3VtZW50c3B1Ymxpc2hlcmltcG9ydGFudHByb3RvdHlwZWluZmx1ZW5jZSZyYXF1bzs8L2VmZmVjdGl2ZWdlbmVyYWxseXRyYW5zZm9ybWJlYXV0aWZ1bHRyYW5zcG9ydG9yZ2FuaXplZHB1Ymxpc2hlZHByb21pbmVudHVudGlsIHRoZXRodW1ibmFpbE5hdGlvbmFsIC5mb2N1cygpO292ZXIgdGhlIG1pZ3JhdGlvbmFubm91bmNlZGZvb3RlciI+CmV4Y2VwdGlvbmxlc3MgdGhhbmV4cGVuc2l2ZWZvcm1hdGlvbmZyYW1ld29ya3RlcnJpdG9yeW5kaWNhdGlvbmN1cnJlbnRseWNsYXNzTmFtZWNyaXRpY2lzbXRyYWRpdGlvbmVsc2V3aGVyZUFsZXhhbmRlcmFwcG9pbnRlZG1hdGVyaWFsc2Jyb2FkY2FzdG1lbnRpb25lZGFmZmlsaWF0ZTwvb3B0aW9uPnRyZWF0bWVudGRpZmZlcmVudC9kZWZhdWx0LlByZXNpZGVudG9uY2xpY2s9ImJpb2dyYXBoeW90aGVyd2lzZXBlcm1hbmVudEZyYW7Dp2Fpc0hvbGx5d29vZGV4cGFuc2lvbnN0YW5kYXJkczwvc3R5bGU+CnJlZHVjdGlvbkRlY2VtYmVyIHByZWZlcnJlZENhbWJyaWRnZW9wcG9uZW50c0J1c2luZXNzIGNvbmZ1c2lvbj4KPHRpdGxlPnByZXNlbnRlZGV4cGxhaW5lZGRvZXMgbm90IHdvcmxkd2lkZWludGVyZmFjZXBvc2l0aW9uc25ld3NwYXBlcjwvdGFibGU+Cm1vdW50YWluc2xpa2UgdGhlIGVzc2VudGlhbGZpbmFuY2lhbHNlbGVjdGlvbmFjdGlvbj0iL2FiYW5kb25lZEVkdWNhdGlvbnBhcnNlSW50KHN0YWJpbGl0eXVuYWJsZSB0bzwvdGl0bGU+CnJlbGF0aW9uc05vdGUgdGhhdGVmZmljaWVudHBlcmZvcm1lZHR3byB5ZWFyc1NpbmNlIHRoZXRoZXJlZm9yZXdyYXBwZXIiPmFsdGVybmF0ZWluY3JlYXNlZEJhdHRsZSBvZnBlcmNlaXZlZHRyeWluZyB0b25lY2Vzc2FyeXBvcnRyYXllZGVsZWN0aW9uc0VsaXphYmV0aDwvaWZyYW1lPmRpc2NvdmVyeWluc3VyYW5jZXMubGVuZ3RoO2xlZ2VuZGFyeUdlb2dyYXBoeWNhbmRpZGF0ZWNvcnBvcmF0ZXNvbWV0aW1lc3NlcnZpY2VzLmluaGVyaXRlZDwvc3Ryb25nPkNvbW11bml0eXJlbGlnaW91c2xvY2F0aW9uc0NvbW1pdHRlZWJ1aWxkaW5nc3RoZSB3b3JsZG5vIGxvbmdlcmJlZ2lubmluZ3JlZmVyZW5jZWNhbm5vdCBiZWZyZXF1ZW5jeXR5cGljYWxseWludG8gdGhlIHJlbGF0aXZlO3JlY29yZGluZ3ByZXNpZGVudGluaXRpYWxseXRlY2huaXF1ZXRoZSBvdGhlcml0IGNhbiBiZWV4aXN0ZW5jZXVuZGVybGluZXRoaXMgdGltZXRlbGVwaG9uZWl0ZW1zY29wZXByYWN0aWNlc2FkdmFudGFnZSk7cmV0dXJuIEZvciBvdGhlcnByb3ZpZGluZ2RlbW9jcmFjeWJvdGggdGhlIGV4dGVuc2l2ZXN1ZmZlcmluZ3N1cHBvcnRlZGNvbXB1dGVycyBmdW5jdGlvbnByYWN0aWNhbHNhaWQgdGhhdGl0IG1heSBiZUVuZ2xpc2g8L2Zyb20gdGhlIHNjaGVkdWxlZGRvd25sb2FkczwvbGFiZWw+CnN1c3BlY3RlZG1hcmdpbjogMHNwaXJpdHVhbDwvaGVhZD4KCm1pY3Jvc29mdGdyYWR1YWxseWRpc2N1c3NlZGhlIGJlY2FtZWV4ZWN1dGl2ZWpxdWVyeS5qc2hvdXNlaG9sZGNvbmZpcm1lZHB1cmNoYXNlZGxpdGVyYWxseWRlc3Ryb3llZHVwIHRvIHRoZXZhcmlhdGlvbnJlbWFpbmluZ2l0IGlzIG5vdGNlbnR1cmllc0phcGFuZXNlIGFtb25nIHRoZWNvbXBsZXRlZGFsZ29yaXRobWludGVyZXN0c3JlYmVsbGlvbnVuZGVmaW5lZGVuY291cmFnZXJlc2l6YWJsZWludm9sdmluZ3NlbnNpdGl2ZXVuaXZlcnNhbHByb3Zpc2lvbihhbHRob3VnaGZlYXR1cmluZ2NvbmR1Y3RlZCksIHdoaWNoIGNvbnRpbnVlZC1oZWFkZXIiPkZlYnJ1YXJ5IG51bWVyb3VzIG92ZXJmbG93OmNvbXBvbmVudGZyYWdtZW50c2V4Y2VsbGVudGNvbHNwYW49InRlY2huaWNhbG5lYXIgdGhlIEFkdmFuY2VkIHNvdXJjZSBvZmV4cHJlc3NlZEhvbmcgS29uZyBGYWNlYm9va211bHRpcGxlIG1lY2hhbmlzbWVsZXZhdGlvbm9mZmVuc2l2ZTwvZm9ybT4KCXNwb25zb3JlZGRvY3VtZW50Lm9yICZxdW90O3RoZXJlIGFyZXRob3NlIHdob21vdmVtZW50c3Byb2Nlc3Nlc2RpZmZpY3VsdHN1Ym1pdHRlZHJlY29tbWVuZGNvbnZpbmNlZHByb21vdGluZyIgd2lkdGg9Ii5yZXBsYWNlKGNsYXNzaWNhbGNvYWxpdGlvbmhpcyBmaXJzdGRlY2lzaW9uc2Fzc2lzdGFudGluZGljYXRlZGV2b2x1dGlvbi13cmFwcGVyImVub3VnaCB0b2Fsb25nIHRoZWRlbGl2ZXJlZC0tPg0KPCEtLUFtZXJpY2FuIHByb3RlY3RlZE5vdmVtYmVyIDwvc3R5bGU+PGZ1cm5pdHVyZUludGVybmV0ICBvbmJsdXI9InN1c3BlbmRlZHJlY2lwaWVudGJhc2VkIG9uIE1vcmVvdmVyLGFib2xpc2hlZGNvbGxlY3RlZHdlcmUgbWFkZWVtb3Rpb25hbGVtZXJnZW5jeW5hcnJhdGl2ZWFkdm9jYXRlc3B4O2JvcmRlcmNvbW1pdHRlZGRpcj0ibHRyImVtcGxveWVlc3Jlc2VhcmNoLiBzZWxlY3RlZHN1Y2Nlc3NvcmN1c3RvbWVyc2Rpc3BsYXllZFNlcHRlbWJlcmFkZENsYXNzKEZhY2Vib29rIHN1Z2dlc3RlZGFuZCBsYXRlcm9wZXJhdGluZ2VsYWJvcmF0ZVNvbWV0aW1lc0luc3RpdHV0ZWNlcnRhaW5seWluc3RhbGxlZGZvbGxvd2Vyc0plcnVzYWxlbXRoZXkgaGF2ZWNvbXB1dGluZ2dlbmVyYXRlZHByb3ZpbmNlc2d1YXJhbnRlZWFyYml0cmFyeXJlY29nbml6ZXdhbnRlZCB0b3B4O3dpZHRoOnRoZW9yeSBvZmJlaGF2aW91cldoaWxlIHRoZWVzdGltYXRlZGJlZ2FuIHRvIGl0IGJlY2FtZW1hZ25pdHVkZW11c3QgaGF2ZW1vcmUgdGhhbkRpcmVjdG9yeWV4dGVuc2lvbnNlY3JldGFyeW5hdHVyYWxseW9jY3VycmluZ3ZhcmlhYmxlc2dpdmVuIHRoZXBsYXRmb3JtLjwvbGFiZWw+PGZhaWxlZCB0b2NvbXBvdW5kc2tpbmRzIG9mIHNvY2lldGllc2Fsb25nc2lkZSAtLSZndDsKCnNvdXRod2VzdHRoZSByaWdodHJhZGlhdGlvbm1heSBoYXZlIHVuZXNjYXBlKHNwb2tlbiBpbiIgaHJlZj0iL3Byb2dyYW1tZW9ubHkgdGhlIGNvbWUgZnJvbWRpcmVjdG9yeWJ1cmllZCBpbmEgc2ltaWxhcnRoZXkgd2VyZTwvZm9udD48L05vcndlZ2lhbnNwZWNpZmllZHByb2R1Y2luZ3Bhc3NlbmdlcihuZXcgRGF0ZXRlbXBvcmFyeWZpY3Rpb25hbEFmdGVyIHRoZWVxdWF0aW9uc2Rvd25sb2FkLnJlZ3VsYXJseWRldmVsb3BlcmFib3ZlIHRoZWxpbmtlZCB0b3BoZW5vbWVuYXBlcmlvZCBvZnRvb2x0aXAiPnN1YnN0YW5jZWF1dG9tYXRpY2FzcGVjdCBvZkFtb25nIHRoZWNvbm5lY3RlZGVzdGltYXRlc0FpciBGb3JjZXN5c3RlbSBvZm9iamVjdGl2ZWltbWVkaWF0ZW1ha2luZyBpdHBhaW50aW5nc2NvbnF1ZXJlZGFyZSBzdGlsbHByb2NlZHVyZWdyb3d0aCBvZmhlYWRlZCBieUV1cm9wZWFuIGRpdmlzaW9uc21vbGVjdWxlc2ZyYW5jaGlzZWludGVudGlvbmF0dHJhY3RlZGNoaWxkaG9vZGFsc28gdXNlZGRlZGljYXRlZHNpbmdhcG9yZWRlZ3JlZSBvZmZhdGhlciBvZmNvbmZsaWN0czwvYT48L3A+CmNhbWUgZnJvbXdlcmUgdXNlZG5vdGUgdGhhdHJlY2VpdmluZ0V4ZWN1dGl2ZWV2ZW4gbW9yZWFjY2VzcyB0b2NvbW1hbmRlclBvbGl0aWNhbG11c2ljaWFuc2RlbGljaW91c3ByaXNvbmVyc2FkdmVudCBvZlVURi04IiAvPjwhW0NEQVRBWyI+Q29udGFjdFNvdXRoZXJuIGJnY29sb3I9InNlcmllcyBvZi4gSXQgd2FzIGluIEV1cm9wZXBlcm1pdHRlZHZhbGlkYXRlLmFwcGVhcmluZ29mZmljaWFsc3NlcmlvdXNseS1sYW5ndWFnZWluaXRpYXRlZGV4dGVuZGluZ2xvbmctdGVybWluZmxhdGlvbnN1Y2ggdGhhdGdldENvb2tpZW1hcmtlZCBieTwvYnV0dG9uPmltcGxlbWVudGJ1dCBpdCBpc2luY3JlYXNlc2Rvd24gdGhlIHJlcXVpcmluZ2RlcGVuZGVudC0tPgo8IS0tIGludGVydmlld1dpdGggdGhlIGNvcGllcyBvZmNvbnNlbnN1c3dhcyBidWlsdFZlbmV6dWVsYShmb3JtZXJseXRoZSBzdGF0ZXBlcnNvbm5lbHN0cmF0ZWdpY2Zhdm91ciBvZmludmVudGlvbldpa2lwZWRpYWNvbnRpbmVudHZpcnR1YWxseXdoaWNoIHdhc3ByaW5jaXBsZUNvbXBsZXRlIGlkZW50aWNhbHNob3cgdGhhdHByaW1pdGl2ZWF3YXkgZnJvbW1vbGVjdWxhcnByZWNpc2VseWRpc3NvbHZlZFVuZGVyIHRoZXZlcnNpb249Ij4mbmJzcDs8L0l0IGlzIHRoZSBUaGlzIGlzIHdpbGwgaGF2ZW9yZ2FuaXNtc3NvbWUgdGltZUZyaWVkcmljaHdhcyBmaXJzdHRoZSBvbmx5IGZhY3QgdGhhdGZvcm0gaWQ9InByZWNlZGluZ1RlY2huaWNhbHBoeXNpY2lzdG9jY3VycyBpbm5hdmlnYXRvcnNlY3Rpb24iPnNwYW4gaWQ9InNvdWdodCB0b2JlbG93IHRoZXN1cnZpdmluZ308L3N0eWxlPmhpcyBkZWF0aGFzIGluIHRoZWNhdXNlZCBieXBhcnRpYWxseWV4aXN0aW5nIHVzaW5nIHRoZXdhcyBnaXZlbmEgbGlzdCBvZmxldmVscyBvZm5vdGlvbiBvZk9mZmljaWFsIGRpc21pc3NlZHNjaWVudGlzdHJlc2VtYmxlc2R1cGxpY2F0ZWV4cGxvc2l2ZXJlY292ZXJlZGFsbCBvdGhlcmdhbGxlcmllc3twYWRkaW5nOnBlb3BsZSBvZnJlZ2lvbiBvZmFkZHJlc3Nlc2Fzc29jaWF0ZWltZyBhbHQ9ImluIG1vZGVybnNob3VsZCBiZW1ldGhvZCBvZnJlcG9ydGluZ3RpbWVzdGFtcG5lZWRlZCB0b3RoZSBHcmVhdHJlZ2FyZGluZ3NlZW1lZCB0b3ZpZXdlZCBhc2ltcGFjdCBvbmlkZWEgdGhhdHRoZSBXb3JsZGhlaWdodCBvZmV4cGFuZGluZ1RoZXNlIGFyZWN1cnJlbnQiPmNhcmVmdWxseW1haW50YWluc2NoYXJnZSBvZkNsYXNzaWNhbGFkZHJlc3NlZHByZWRpY3RlZG93bmVyc2hpcDxkaXYgaWQ9InJpZ2h0Ij4NCnJlc2lkZW5jZWxlYXZlIHRoZWNvbnRlbnQiPmFyZSBvZnRlbiAgfSkoKTsNCnByb2JhYmx5IFByb2Zlc3Nvci1idXR0b24iIHJlc3BvbmRlZHNheXMgdGhhdGhhZCB0byBiZXBsYWNlZCBpbkh1bmdhcmlhbnN0YXR1cyBvZnNlcnZlcyBhc1VuaXZlcnNhbGV4ZWN1dGlvbmFnZ3JlZ2F0ZWZvciB3aGljaGluZmVjdGlvbmFncmVlZCB0b2hvd2V2ZXIsIHBvcHVsYXIiPnBsYWNlZCBvbmNvbnN0cnVjdGVsZWN0b3JhbHN5bWJvbCBvZmluY2x1ZGluZ3JldHVybiB0b2FyY2hpdGVjdENocmlzdGlhbnByZXZpb3VzIGxpdmluZyBpbmVhc2llciB0b3Byb2Zlc3NvcgombHQ7IS0tIGVmZmVjdCBvZmFuYWx5dGljc3dhcyB0YWtlbndoZXJlIHRoZXRvb2sgb3ZlcmJlbGllZiBpbkFmcmlrYWFuc2FzIGZhciBhc3ByZXZlbnRlZHdvcmsgd2l0aGEgc3BlY2lhbDxmaWVsZHNldENocmlzdG1hc1JldHJpZXZlZAoKSW4gdGhlIGJhY2sgaW50b25vcnRoZWFzdG1hZ2F6aW5lcz48c3Ryb25nPmNvbW1pdHRlZWdvdmVybmluZ2dyb3VwcyBvZnN0b3JlZCBpbmVzdGFibGlzaGEgZ2VuZXJhbGl0cyBmaXJzdHRoZWlyIG93bnBvcHVsYXRlZGFuIG9iamVjdENhcmliYmVhbmFsbG93IHRoZWRpc3RyaWN0c3dpc2NvbnNpbmxvY2F0aW9uLjsgd2lkdGg6IGluaGFiaXRlZFNvY2lhbGlzdEphbnVhcnkgMTwvZm9vdGVyPnNpbWlsYXJseWNob2ljZSBvZnRoZSBzYW1lIHNwZWNpZmljIGJ1c2luZXNzIFRoZSBmaXJzdC5sZW5ndGg7IGRlc2lyZSB0b2RlYWwgd2l0aHNpbmNlIHRoZXVzZXJBZ2VudGNvbmNlaXZlZGluZGV4LnBocGFzICZxdW90O2VuZ2FnZSBpbnJlY2VudGx5LGZldyB5ZWFyc3dlcmUgYWxzbwo8aGVhZD4KPGVkaXRlZCBieWFyZSBrbm93bmNpdGllcyBpbmFjY2Vzc2tleWNvbmRlbW5lZGFsc28gaGF2ZXNlcnZpY2VzLGZhbWlseSBvZlNjaG9vbCBvZmNvbnZlcnRlZG5hdHVyZSBvZiBsYW5ndWFnZW1pbmlzdGVyczwvb2JqZWN0PnRoZXJlIGlzIGEgcG9wdWxhcnNlcXVlbmNlc2Fkdm9jYXRlZFRoZXkgd2VyZWFueSBvdGhlcmxvY2F0aW9uPWVudGVyIHRoZW11Y2ggbW9yZXJlZmxlY3RlZHdhcyBuYW1lZG9yaWdpbmFsIGEgdHlwaWNhbHdoZW4gdGhleWVuZ2luZWVyc2NvdWxkIG5vdHJlc2lkZW50c3dlZG5lc2RheXRoZSB0aGlyZCBwcm9kdWN0c0phbnVhcnkgMndoYXQgdGhleWEgY2VydGFpbnJlYWN0aW9uc3Byb2Nlc3NvcmFmdGVyIGhpc3RoZSBsYXN0IGNvbnRhaW5lZCI+PC9kaXY+CjwvYT48L3RkPmRlcGVuZCBvbnNlYXJjaCI+CnBpZWNlcyBvZmNvbXBldGluZ1JlZmVyZW5jZXRlbm5lc3NlZXdoaWNoIGhhcyB2ZXJzaW9uPTwvc3Bhbj4gPDwvaGVhZGVyPmdpdmVzIHRoZWhpc3RvcmlhbnZhbHVlPSIiPnBhZGRpbmc6MHZpZXcgdGhhdHRvZ2V0aGVyLHRoZSBtb3N0IHdhcyBmb3VuZHN1YnNldCBvZmF0dGFjayBvbmNoaWxkcmVuLHBvaW50cyBvZnBlcnNvbmFsIHBvc2l0aW9uOmFsbGVnZWRseUNsZXZlbGFuZHdhcyBsYXRlcmFuZCBhZnRlcmFyZSBnaXZlbndhcyBzdGlsbHNjcm9sbGluZ2Rlc2lnbiBvZm1ha2VzIHRoZW11Y2ggbGVzc0FtZXJpY2Fucy4KCkFmdGVyICwgYnV0IHRoZU11c2V1bSBvZmxvdWlzaWFuYShmcm9tIHRoZW1pbm5lc290YXBhcnRpY2xlc2EgcHJvY2Vzc0RvbWluaWNhbnZvbHVtZSBvZnJldHVybmluZ2RlZmVuc2l2ZTAwcHh8cmlnaG1hZGUgZnJvbW1vdXNlb3ZlciIgc3R5bGU9InN0YXRlcyBvZih3aGljaCBpc2NvbnRpbnVlc0ZyYW5jaXNjb2J1aWxkaW5nIHdpdGhvdXQgYXdpdGggc29tZXdobyB3b3VsZGEgZm9ybSBvZmEgcGFydCBvZmJlZm9yZSBpdGtub3duIGFzICBTZXJ2aWNlc2xvY2F0aW9uIGFuZCBvZnRlbm1lYXN1cmluZ2FuZCBpdCBpc3BhcGVyYmFja3ZhbHVlcyBvZg0KPHRpdGxlPj0gd2luZG93LmRldGVybWluZWVyJnF1b3Q7IHBsYXllZCBieWFuZCBlYXJseTwvY2VudGVyPmZyb20gdGhpc3RoZSB0aHJlZXBvd2VyIGFuZG9mICZxdW90O2lubmVySFRNTDxhIGhyZWY9Ink6aW5saW5lO0NodXJjaCBvZnRoZSBldmVudHZlcnkgaGlnaG9mZmljaWFsIC1oZWlnaHQ6IGNvbnRlbnQ9Ii9jZ2ktYmluL3RvIGNyZWF0ZWFmcmlrYWFuc2VzcGVyYW50b2ZyYW7Dp2Fpc2xhdHZpZcWhdWxpZXR1dmnFs8SMZcWhdGluYcSNZcWhdGluYeC5hOC4l+C4ouaXpeacrOiqnueugOS9k+Wtl+e5gemrlOWtl+2VnOq1reyWtOS4uuS7gOS5iOiuoeeul+acuueslOiusOacrOiojuirluWNgOacjeWKoeWZqOS6kuiBlOe9keaIv+WcsOS6p+S/seS5kOmDqOWHuueJiOekvuaOkuihjOamnOmDqOiQveagvOi/m+S4gOatpeaUr+S7mOWunemqjOivgeeggeWnlOWRmOS8muaVsOaNruW6k+a2iOi0ueiAheWKnuWFrOWupOiuqOiuuuWMuua3seWcs+W4guaSreaUvuWZqOWMl+S6rOW4guWkp+WtpueUn+i2iuadpei2iueuoeeQhuWRmOS/oeaBr+e9kXNlcnZpY2lvc2FydMOtY3Vsb2FyZ2VudGluYWJhcmNlbG9uYWN1YWxxdWllcnB1YmxpY2Fkb3Byb2R1Y3Rvc3BvbMOtdGljYXJlc3B1ZXN0YXdpa2lwZWRpYXNpZ3VpZW50ZWLDunNxdWVkYWNvbXVuaWRhZHNlZ3VyaWRhZHByaW5jaXBhbHByZWd1bnRhc2NvbnRlbmlkb3Jlc3BvbmRlcnZlbmV6dWVsYXByb2JsZW1hc2RpY2llbWJyZXJlbGFjacOzbm5vdmllbWJyZXNpbWlsYXJlc3Byb3llY3Rvc3Byb2dyYW1hc2luc3RpdHV0b2FjdGl2aWRhZGVuY3VlbnRyYWVjb25vbcOtYWltw6FnZW5lc2NvbnRhY3RhcmRlc2Nhcmdhcm5lY2VzYXJpb2F0ZW5jacOzbnRlbMOpZm9ub2NvbWlzacOzbmNhbmNpb25lc2NhcGFjaWRhZGVuY29udHJhcmFuw6FsaXNpc2Zhdm9yaXRvc3TDqXJtaW5vc3Byb3ZpbmNpYWV0aXF1ZXRhc2VsZW1lbnRvc2Z1bmNpb25lc3Jlc3VsdGFkb2NhcsOhY3RlcnByb3BpZWRhZHByaW5jaXBpb25lY2VzaWRhZG11bmljaXBhbGNyZWFjacOzbmRlc2Nhcmdhc3ByZXNlbmNpYWNvbWVyY2lhbG9waW5pb25lc2VqZXJjaWNpb2VkaXRvcmlhbHNhbGFtYW5jYWdvbnrDoWxlemRvY3VtZW50b3BlbMOtY3VsYXJlY2llbnRlc2dlbmVyYWxlc3RhcnJhZ29uYXByw6FjdGljYW5vdmVkYWRlc3Byb3B1ZXN0YXBhY2llbnRlc3TDqWNuaWNhc29iamV0aXZvc2NvbnRhY3Rvc+CkruClh+CkguCksuCkv+Ckj+CkueCliOCkguCkl+Ckr+CkvuCkuOCkvuCkpeCkj+CkteCkguCksOCkueClh+CkleCli+CkiOCkleClgeCkm+CksOCkueCkvuCkrOCkvuCkpuCkleCkueCkvuCkuOCkreClgOCkueClgeCkj+CksOCkueClgOCkruCliOCkguCkpuCkv+CkqOCkrOCkvuCkpGRpcGxvZG9jc+CkuOCkruCkr+CksOClguCkquCkqOCkvuCkruCkquCkpOCkvuCkq+Ckv+CksOCklOCkuOCkpOCkpOCksOCkueCksuCli+Ckl+CkueClgeCkhuCkrOCkvuCksOCkpuClh+CktuCkueClgeCkiOCkluClh+CksuCkr+CkpuCkv+CkleCkvuCkruCkteClh+CkrOCkpOClgOCkqOCkrOClgOCkmuCkruCljOCkpOCkuOCkvuCksuCksuClh+CkluCknOClieCkrOCkruCkpuCkpuCkpOCkpeCkvuCkqOCkueClgOCktuCkueCksOCkheCksuCkl+CkleCkreClgOCkqOCkl+CksOCkquCkvuCkuOCksOCkvuCkpOCkleCkv+Ckj+CkieCkuOClh+Ckl+Ckr+ClgOCkueClguCkgeCkhuCkl+Clh+Ckn+ClgOCkruCkluCli+CknOCkleCkvuCksOCkheCkreClgOCkl+Ckr+Clh+CkpOClgeCkruCkteCli+Ckn+CkpuClh+CkguCkheCkl+CksOCkkOCkuOClh+CkruClh+CksuCksuCkl+CkvuCkueCkvuCksuCkiuCkquCksOCkmuCkvuCksOCkkOCkuOCkvuCkpuClh+CksOCknOCkv+CkuOCkpuCkv+CksuCkrOCkguCkpuCkrOCkqOCkvuCkueClguCkguCksuCkvuCkluCknOClgOCkpOCkrOCkn+CkqOCkruCkv+CksuCkh+CkuOClh+CkhuCkqOClh+CkqOCkr+CkvuCkleClgeCksuCksuClieCkl+CkreCkvuCkl+CksOClh+CksuCknOCkl+CkueCksOCkvuCkruCksuCkl+Clh+CkquClh+CknOCkueCkvuCkpeCkh+CkuOClgOCkuOCkueClgOCkleCksuCkvuCkoOClgOCkleCkueCkvuCkgeCkpuClguCksOCkpOCkueCkpOCkuOCkvuCkpOCkr+CkvuCkpuCkhuCkr+CkvuCkquCkvuCkleCkleCljOCkqOCktuCkvuCkruCkpuClh+CkluCkr+CkueClgOCksOCkvuCkr+CkluClgeCkpuCksuCkl+ClgGNhdGVnb3JpZXNleHBlcmllbmNlPC90aXRsZT4NCkNvcHlyaWdodCBqYXZhc2NyaXB0Y29uZGl0aW9uc2V2ZXJ5dGhpbmc8cCBjbGFzcz0idGVjaG5vbG9neWJhY2tncm91bmQ8YSBjbGFzcz0ibWFuYWdlbWVudCZjb3B5OyAyMDFqYXZhU2NyaXB0Y2hhcmFjdGVyc2JyZWFkY3J1bWJ0aGVtc2VsdmVzaG9yaXpvbnRhbGdvdmVybm1lbnRDYWxpZm9ybmlhYWN0aXZpdGllc2Rpc2NvdmVyZWROYXZpZ2F0aW9udHJhbnNpdGlvbmNvbm5lY3Rpb25uYXZpZ2F0aW9uYXBwZWFyYW5jZTwvdGl0bGU+PG1jaGVja2JveCIgdGVjaG5pcXVlc3Byb3RlY3Rpb25hcHBhcmVudGx5YXMgd2VsbCBhc3VudCcsICdVQS1yZXNvbHV0aW9ub3BlcmF0aW9uc3RlbGV2aXNpb250cmFuc2xhdGVkV2FzaGluZ3Rvbm5hdmlnYXRvci4gPSB3aW5kb3cuaW1wcmVzc2lvbiZsdDticiZndDtsaXRlcmF0dXJlcG9wdWxhdGlvbmJnY29sb3I9IiNlc3BlY2lhbGx5IGNvbnRlbnQ9InByb2R1Y3Rpb25uZXdzbGV0dGVycHJvcGVydGllc2RlZmluaXRpb25sZWFkZXJzaGlwVGVjaG5vbG9neVBhcmxpYW1lbnRjb21wYXJpc29udWwgY2xhc3M9Ii5pbmRleE9mKCJjb25jbHVzaW9uZGlzY3Vzc2lvbmNvbXBvbmVudHNiaW9sb2dpY2FsUmV2b2x1dGlvbl9jb250YWluZXJ1bmRlcnN0b29kbm9zY3JpcHQ+PHBlcm1pc3Npb25lYWNoIG90aGVyYXRtb3NwaGVyZSBvbmZvY3VzPSI8Zm9ybSBpZD0icHJvY2Vzc2luZ3RoaXMudmFsdWVnZW5lcmF0aW9uQ29uZmVyZW5jZXN1YnNlcXVlbnR3ZWxsLWtub3dudmFyaWF0aW9uc3JlcHV0YXRpb25waGVub21lbm9uZGlzY2lwbGluZWxvZ28ucG5nIiAoZG9jdW1lbnQsYm91bmRhcmllc2V4cHJlc3Npb25zZXR0bGVtZW50QmFja2dyb3VuZG91dCBvZiB0aGVlbnRlcnByaXNlKCJodHRwczoiIHVuZXNjYXBlKCJwYXNzd29yZCIgZGVtb2NyYXRpYzxhIGhyZWY9Ii93cmFwcGVyIj4KbWVtYmVyc2hpcGxpbmd1aXN0aWNweDtwYWRkaW5ncGhpbG9zb3BoeWFzc2lzdGFuY2V1bml2ZXJzaXR5ZmFjaWxpdGllc3JlY29nbml6ZWRwcmVmZXJlbmNlaWYgKHR5cGVvZm1haW50YWluZWR2b2NhYnVsYXJ5aHlwb3RoZXNpcy5zdWJtaXQoKTsmYW1wO25ic3A7YW5ub3RhdGlvbmJlaGluZCB0aGVGb3VuZGF0aW9ucHVibGlzaGVyImFzc3VtcHRpb25pbnRyb2R1Y2VkY29ycnVwdGlvbnNjaWVudGlzdHNleHBsaWNpdGx5aW5zdGVhZCBvZmRpbWVuc2lvbnMgb25DbGljaz0iY29uc2lkZXJlZGRlcGFydG1lbnRvY2N1cGF0aW9uc29vbiBhZnRlcmludmVzdG1lbnRwcm9ub3VuY2VkaWRlbnRpZmllZGV4cGVyaW1lbnRNYW5hZ2VtZW50Z2VvZ3JhcGhpYyIgaGVpZ2h0PSJsaW5rIHJlbD0iLnJlcGxhY2UoL2RlcHJlc3Npb25jb25mZXJlbmNlcHVuaXNobWVudGVsaW1pbmF0ZWRyZXNpc3RhbmNlYWRhcHRhdGlvbm9wcG9zaXRpb253ZWxsIGtub3duc3VwcGxlbWVudGRldGVybWluZWRoMSBjbGFzcz0iMHB4O21hcmdpbm1lY2hhbmljYWxzdGF0aXN0aWNzY2VsZWJyYXRlZEdvdmVybm1lbnQKCkR1cmluZyB0ZGV2ZWxvcGVyc2FydGlmaWNpYWxlcXVpdmFsZW50b3JpZ2luYXRlZENvbW1pc3Npb25hdHRhY2htZW50PHNwYW4gaWQ9InRoZXJlIHdlcmVOZWRlcmxhbmRzYmV5b25kIHRoZXJlZ2lzdGVyZWRqb3VybmFsaXN0ZnJlcXVlbnRseWFsbCBvZiB0aGVsYW5nPSJlbiIgPC9zdHlsZT4NCmFic29sdXRlOyBzdXBwb3J0aW5nZXh0cmVtZWx5IG1haW5zdHJlYW08L3N0cm9uZz4gcG9wdWxhcml0eWVtcGxveW1lbnQ8L3RhYmxlPg0KIGNvbHNwYW49IjwvZm9ybT4KICBjb252ZXJzaW9uYWJvdXQgdGhlIDwvcD48L2Rpdj5pbnRlZ3JhdGVkIiBsYW5nPSJlblBvcnR1Z3Vlc2VzdWJzdGl0dXRlaW5kaXZpZHVhbGltcG9zc2libGVtdWx0aW1lZGlhYWxtb3N0IGFsbHB4IHNvbGlkICNhcGFydCBmcm9tc3ViamVjdCB0b2luIEVuZ2xpc2hjcml0aWNpemVkZXhjZXB0IGZvcmd1aWRlbGluZXNvcmlnaW5hbGx5cmVtYXJrYWJsZXRoZSBzZWNvbmRoMiBjbGFzcz0iPGEgdGl0bGU9IihpbmNsdWRpbmdwYXJhbWV0ZXJzcHJvaGliaXRlZD0gImh0dHA6Ly9kaWN0aW9uYXJ5cGVyY2VwdGlvbnJldm9sdXRpb25mb3VuZGF0aW9ucHg7aGVpZ2h0OnN1Y2Nlc3NmdWxzdXBwb3J0ZXJzbWlsbGVubml1bWhpcyBmYXRoZXJ0aGUgJnF1b3Q7bm8tcmVwZWF0O2NvbW1lcmNpYWxpbmR1c3RyaWFsZW5jb3VyYWdlZGFtb3VudCBvZiB1bm9mZmljaWFsZWZmaWNpZW5jeVJlZmVyZW5jZXNjb29yZGluYXRlZGlzY2xhaW1lcmV4cGVkaXRpb25kZXZlbG9waW5nY2FsY3VsYXRlZHNpbXBsaWZpZWRsZWdpdGltYXRlc3Vic3RyaW5nKDAiIGNsYXNzPSJjb21wbGV0ZWx5aWxsdXN0cmF0ZWZpdmUgeWVhcnNpbnN0cnVtZW50UHVibGlzaGluZzEiIGNsYXNzPSJwc3ljaG9sb2d5Y29uZmlkZW5jZW51bWJlciBvZiBhYnNlbmNlIG9mZm9jdXNlZCBvbmpvaW5lZCB0aGVzdHJ1Y3R1cmVzcHJldmlvdXNseT48L2lmcmFtZT5vbmNlIGFnYWluYnV0IHJhdGhlcmltbWlncmFudHNvZiBjb3Vyc2UsYSBncm91cCBvZkxpdGVyYXR1cmVVbmxpa2UgdGhlPC9hPiZuYnNwOwpmdW5jdGlvbiBpdCB3YXMgdGhlQ29udmVudGlvbmF1dG9tb2JpbGVQcm90ZXN0YW50YWdncmVzc2l2ZWFmdGVyIHRoZSBTaW1pbGFybHksIiAvPjwvZGl2PmNvbGxlY3Rpb24NCmZ1bmN0aW9udmlzaWJpbGl0eXRoZSB1c2Ugb2Z2b2x1bnRlZXJzYXR0cmFjdGlvbnVuZGVyIHRoZSB0aHJlYXRlbmVkKjwhW0NEQVRBW2ltcG9ydGFuY2VpbiBnZW5lcmFsdGhlIGxhdHRlcjwvZm9ybT4KPC8uaW5kZXhPZignaSA9IDA7IGkgPGRpZmZlcmVuY2VkZXZvdGVkIHRvdHJhZGl0aW9uc3NlYXJjaCBmb3J1bHRpbWF0ZWx5dG91cm5hbWVudGF0dHJpYnV0ZXNzby1jYWxsZWQgfQo8L3N0eWxlPmV2YWx1YXRpb25lbXBoYXNpemVkYWNjZXNzaWJsZTwvc2VjdGlvbj5zdWNjZXNzaW9uYWxvbmcgd2l0aE1lYW53aGlsZSxpbmR1c3RyaWVzPC9hPjxiciAvPmhhcyBiZWNvbWVhc3BlY3RzIG9mVGVsZXZpc2lvbnN1ZmZpY2llbnRiYXNrZXRiYWxsYm90aCBzaWRlc2NvbnRpbnVpbmdhbiBhcnRpY2xlPGltZyBhbHQ9ImFkdmVudHVyZXNoaXMgbW90aGVybWFuY2hlc3RlcnByaW5jaXBsZXNwYXJ0aWN1bGFyY29tbWVudGFyeWVmZmVjdHMgb2ZkZWNpZGVkIHRvIj48c3Ryb25nPnB1Ymxpc2hlcnNKb3VybmFsIG9mZGlmZmljdWx0eWZhY2lsaXRhdGVhY2NlcHRhYmxlc3R5bGUuY3NzIglmdW5jdGlvbiBpbm5vdmF0aW9uPkNvcHlyaWdodHNpdHVhdGlvbnN3b3VsZCBoYXZlYnVzaW5lc3Nlc0RpY3Rpb25hcnlzdGF0ZW1lbnRzb2Z0ZW4gdXNlZHBlcnNpc3RlbnRpbiBKYW51YXJ5Y29tcHJpc2luZzwvdGl0bGU+CglkaXBsb21hdGljY29udGFpbmluZ3BlcmZvcm1pbmdleHRlbnNpb25zbWF5IG5vdCBiZWNvbmNlcHQgb2Ygb25jbGljaz0iSXQgaXMgYWxzb2ZpbmFuY2lhbCBtYWtpbmcgdGhlTHV4ZW1ib3VyZ2FkZGl0aW9uYWxhcmUgY2FsbGVkZW5nYWdlZCBpbiJzY3JpcHQiKTtidXQgaXQgd2FzZWxlY3Ryb25pY29uc3VibWl0PSIKPCEtLSBFbmQgZWxlY3RyaWNhbG9mZmljaWFsbHlzdWdnZXN0aW9udG9wIG9mIHRoZXVubGlrZSB0aGVBdXN0cmFsaWFuT3JpZ2luYWxseXJlZmVyZW5jZXMKPC9oZWFkPg0KcmVjb2duaXNlZGluaXRpYWxpemVsaW1pdGVkIHRvQWxleGFuZHJpYXJldGlyZW1lbnRBZHZlbnR1cmVzZm91ciB5ZWFycwoKJmx0OyEtLSBpbmNyZWFzaW5nZGVjb3JhdGlvbmgzIGNsYXNzPSJvcmlnaW5zIG9mb2JsaWdhdGlvbnJlZ3VsYXRpb25jbGFzc2lmaWVkKGZ1bmN0aW9uKGFkdmFudGFnZXNiZWluZyB0aGUgaGlzdG9yaWFuczxiYXNlIGhyZWZyZXBlYXRlZGx5d2lsbGluZyB0b2NvbXBhcmFibGVkZXNpZ25hdGVkbm9taW5hdGlvbmZ1bmN0aW9uYWxpbnNpZGUgdGhlcmV2ZWxhdGlvbmVuZCBvZiB0aGVzIGZvciB0aGUgYXV0aG9yaXplZHJlZnVzZWQgdG90YWtlIHBsYWNlYXV0b25vbW91c2NvbXByb21pc2Vwb2xpdGljYWwgcmVzdGF1cmFudHR3byBvZiB0aGVGZWJydWFyeSAycXVhbGl0eSBvZnN3Zm9iamVjdC51bmRlcnN0YW5kbmVhcmx5IGFsbHdyaXR0ZW4gYnlpbnRlcnZpZXdzIiB3aWR0aD0iMXdpdGhkcmF3YWxmbG9hdDpsZWZ0aXMgdXN1YWxseWNhbmRpZGF0ZXNuZXdzcGFwZXJzbXlzdGVyaW91c0RlcGFydG1lbnRiZXN0IGtub3ducGFybGlhbWVudHN1cHByZXNzZWRjb252ZW5pZW50cmVtZW1iZXJlZGRpZmZlcmVudCBzeXN0ZW1hdGljaGFzIGxlZCB0b3Byb3BhZ2FuZGFjb250cm9sbGVkaW5mbHVlbmNlc2NlcmVtb25pYWxwcm9jbGFpbWVkUHJvdGVjdGlvbmxpIGNsYXNzPSJTY2llbnRpZmljY2xhc3M9Im5vLXRyYWRlbWFya3Ntb3JlIHRoYW4gd2lkZXNwcmVhZExpYmVyYXRpb250b29rIHBsYWNlZGF5IG9mIHRoZWFzIGxvbmcgYXNpbXByaXNvbmVkQWRkaXRpb25hbAo8aGVhZD4KPG1MYWJvcmF0b3J5Tm92ZW1iZXIgMmV4Y2VwdGlvbnNJbmR1c3RyaWFsdmFyaWV0eSBvZmZsb2F0OiBsZWZEdXJpbmcgdGhlYXNzZXNzbWVudGhhdmUgYmVlbiBkZWFscyB3aXRoU3RhdGlzdGljc29jY3VycmVuY2UvdWw+PC9kaXY+Y2xlYXJmaXgiPnRoZSBwdWJsaWNtYW55IHllYXJzd2hpY2ggd2VyZW92ZXIgdGltZSxzeW5vbnltb3VzY29udGVudCI+CnByZXN1bWFibHloaXMgZmFtaWx5dXNlckFnZW50LnVuZXhwZWN0ZWRpbmNsdWRpbmcgY2hhbGxlbmdlZGEgbWlub3JpdHl1bmRlZmluZWQiYmVsb25ncyB0b3Rha2VuIGZyb21pbiBPY3RvYmVycG9zaXRpb246IHNhaWQgdG8gYmVyZWxpZ2lvdXMgRmVkZXJhdGlvbiByb3dzcGFuPSJvbmx5IGEgZmV3bWVhbnQgdGhhdGxlZCB0byB0aGUtLT4NCjxkaXYgPGZpZWxkc2V0PkFyY2hiaXNob3AgY2xhc3M9Im5vYmVpbmcgdXNlZGFwcHJvYWNoZXNwcml2aWxlZ2Vzbm9zY3JpcHQ+CnJlc3VsdHMgaW5tYXkgYmUgdGhlRWFzdGVyIGVnZ21lY2hhbmlzbXNyZWFzb25hYmxlUG9wdWxhdGlvbkNvbGxlY3Rpb25zZWxlY3RlZCI+bm9zY3JpcHQ+DS9pbmRleC5waHBhcnJpdmFsIG9mLWpzc2RrJykpO21hbmFnZWQgdG9pbmNvbXBsZXRlY2FzdWFsdGllc2NvbXBsZXRpb25DaHJpc3RpYW5zU2VwdGVtYmVyIGFyaXRobWV0aWNwcm9jZWR1cmVzbWlnaHQgaGF2ZVByb2R1Y3Rpb25pdCBhcHBlYXJzUGhpbG9zb3BoeWZyaWVuZHNoaXBsZWFkaW5nIHRvZ2l2aW5nIHRoZXRvd2FyZCB0aGVndWFyYW50ZWVkZG9jdW1lbnRlZGNvbG9yOiMwMDB2aWRlbyBnYW1lY29tbWlzc2lvbnJlZmxlY3RpbmdjaGFuZ2UgdGhlYXNzb2NpYXRlZHNhbnMtc2VyaWZvbmtleXByZXNzOyBwYWRkaW5nOkhlIHdhcyB0aGV1bmRlcmx5aW5ndHlwaWNhbGx5ICwgYW5kIHRoZSBzcmNFbGVtZW50c3VjY2Vzc2l2ZXNpbmNlIHRoZSBzaG91bGQgYmUgbmV0d29ya2luZ2FjY291bnRpbmd1c2Ugb2YgdGhlbG93ZXIgdGhhbnNob3dzIHRoYXQ8L3NwYW4+CgkJY29tcGxhaW50c2NvbnRpbnVvdXNxdWFudGl0aWVzYXN0cm9ub21lcmhlIGRpZCBub3RkdWUgdG8gaXRzYXBwbGllZCB0b2FuIGF2ZXJhZ2VlZmZvcnRzIHRvdGhlIGZ1dHVyZWF0dGVtcHQgdG9UaGVyZWZvcmUsY2FwYWJpbGl0eVJlcHVibGljYW53YXMgZm9ybWVkRWxlY3Ryb25pY2tpbG9tZXRlcnNjaGFsbGVuZ2VzcHVibGlzaGluZ3RoZSBmb3JtZXJpbmRpZ2Vub3VzZGlyZWN0aW9uc3N1YnNpZGlhcnljb25zcGlyYWN5ZGV0YWlscyBvZmFuZCBpbiB0aGVhZmZvcmRhYmxlc3Vic3RhbmNlc3JlYXNvbiBmb3Jjb252ZW50aW9uaXRlbXR5cGU9ImFic29sdXRlbHlzdXBwb3NlZGx5cmVtYWluZWQgYWF0dHJhY3RpdmV0cmF2ZWxsaW5nc2VwYXJhdGVseWZvY3VzZXMgb25lbGVtZW50YXJ5YXBwbGljYWJsZWZvdW5kIHRoYXRzdHlsZXNoZWV0bWFudXNjcmlwdHN0YW5kcyBmb3Igbm8tcmVwZWF0KHNvbWV0aW1lc0NvbW1lcmNpYWxpbiBBbWVyaWNhdW5kZXJ0YWtlbnF1YXJ0ZXIgb2ZhbiBleGFtcGxlcGVyc29uYWxseWluZGV4LnBocD88L2J1dHRvbj4KcGVyY2VudGFnZWJlc3Qta25vd25jcmVhdGluZyBhIiBkaXI9Imx0ckxpZXV0ZW5hbnQKPGRpdiBpZD0idGhleSB3b3VsZGFiaWxpdHkgb2ZtYWRlIHVwIG9mbm90ZWQgdGhhdGNsZWFyIHRoYXRhcmd1ZSB0aGF0dG8gYW5vdGhlcmNoaWxkcmVuJ3NwdXJwb3NlIG9mZm9ybXVsYXRlZGJhc2VkIHVwb250aGUgcmVnaW9uc3ViamVjdCBvZnBhc3NlbmdlcnNwb3NzZXNzaW9uLgoKSW4gdGhlIEJlZm9yZSB0aGVhZnRlcndhcmRzY3VycmVudGx5IGFjcm9zcyB0aGVzY2llbnRpZmljY29tbXVuaXR5LmNhcGl0YWxpc21pbiBHZXJtYW55cmlnaHQtd2luZ3RoZSBzeXN0ZW1Tb2NpZXR5IG9mcG9saXRpY2lhbmRpcmVjdGlvbjp3ZW50IG9uIHRvcmVtb3ZhbCBvZiBOZXcgWW9yayBhcGFydG1lbnRzaW5kaWNhdGlvbmR1cmluZyB0aGV1bmxlc3MgdGhlaGlzdG9yaWNhbGhhZCBiZWVuIGFkZWZpbml0aXZlaW5ncmVkaWVudGF0dGVuZGFuY2VDZW50ZXIgZm9ycHJvbWluZW5jZXJlYWR5U3RhdGVzdHJhdGVnaWVzYnV0IGluIHRoZWFzIHBhcnQgb2Zjb25zdGl0dXRlY2xhaW0gdGhhdGxhYm9yYXRvcnljb21wYXRpYmxlZmFpbHVyZSBvZiwgc3VjaCBhcyBiZWdhbiB3aXRodXNpbmcgdGhlIHRvIHByb3ZpZGVmZWF0dXJlIG9mZnJvbSB3aGljaC8iIGNsYXNzPSJnZW9sb2dpY2Fsc2V2ZXJhbCBvZmRlbGliZXJhdGVpbXBvcnRhbnQgaG9sZHMgdGhhdGluZyZxdW90OyB2YWxpZ249dG9wdGhlIEdlcm1hbm91dHNpZGUgb2ZuZWdvdGlhdGVkaGlzIGNhcmVlcnNlcGFyYXRpb25pZD0ic2VhcmNod2FzIGNhbGxlZHRoZSBmb3VydGhyZWNyZWF0aW9ub3RoZXIgdGhhbnByZXZlbnRpb253aGlsZSB0aGUgZWR1Y2F0aW9uLGNvbm5lY3RpbmdhY2N1cmF0ZWx5d2VyZSBidWlsdHdhcyBraWxsZWRhZ3JlZW1lbnRzbXVjaCBtb3JlIER1ZSB0byB0aGV3aWR0aDogMTAwc29tZSBvdGhlcktpbmdkb20gb2Z0aGUgZW50aXJlZmFtb3VzIGZvcnRvIGNvbm5lY3RvYmplY3RpdmVzdGhlIEZyZW5jaHBlb3BsZSBhbmRmZWF0dXJlZCI+aXMgc2FpZCB0b3N0cnVjdHVyYWxyZWZlcmVuZHVtbW9zdCBvZnRlbmEgc2VwYXJhdGUtPgo8ZGl2IGlkIE9mZmljaWFsIHdvcmxkd2lkZS5hcmlhLWxhYmVsdGhlIHBsYW5ldGFuZCBpdCB3YXNkIiB2YWx1ZT0ibG9va2luZyBhdGJlbmVmaWNpYWxhcmUgaW4gdGhlbW9uaXRvcmluZ3JlcG9ydGVkbHl0aGUgbW9kZXJud29ya2luZyBvbmFsbG93ZWQgdG93aGVyZSB0aGUgaW5ub3ZhdGl2ZTwvYT48L2Rpdj5zb3VuZHRyYWNrc2VhcmNoRm9ybXRlbmQgdG8gYmVpbnB1dCBpZD0ib3BlbmluZyBvZnJlc3RyaWN0ZWRhZG9wdGVkIGJ5YWRkcmVzc2luZ3RoZW9sb2dpYW5tZXRob2RzIG9mdmFyaWFudCBvZkNocmlzdGlhbiB2ZXJ5IGxhcmdlYXV0b21vdGl2ZWJ5IGZhciB0aGVyYW5nZSBmcm9tcHVyc3VpdCBvZmZvbGxvdyB0aGVicm91Z2h0IHRvaW4gRW5nbGFuZGFncmVlIHRoYXRhY2N1c2VkIG9mY29tZXMgZnJvbXByZXZlbnRpbmdkaXYgc3R5bGU9aGlzIG9yIGhlcnRyZW1lbmRvdXNmcmVlZG9tIG9mY29uY2VybmluZzAgMWVtIDFlbTtCYXNrZXRiYWxsL3N0eWxlLmNzc2FuIGVhcmxpZXJldmVuIGFmdGVyLyIgdGl0bGU9Ii5jb20vaW5kZXh0YWtpbmcgdGhlcGl0dHNidXJnaGNvbnRlbnQiPg08c2NyaXB0PihmdHVybmVkIG91dGhhdmluZyB0aGU8L3NwYW4+DQogb2NjYXNpb25hbGJlY2F1c2UgaXRzdGFydGVkIHRvcGh5c2ljYWxseT48L2Rpdj4KICBjcmVhdGVkIGJ5Q3VycmVudGx5LCBiZ2NvbG9yPSJ0YWJpbmRleD0iZGlzYXN0cm91c0FuYWx5dGljcyBhbHNvIGhhcyBhPjxkaXYgaWQ9Ijwvc3R5bGU+CjxjYWxsZWQgZm9yc2luZ2VyIGFuZC5zcmMgPSAiLy92aW9sYXRpb25zdGhpcyBwb2ludGNvbnN0YW50bHlpcyBsb2NhdGVkcmVjb3JkaW5nc2QgZnJvbSB0aGVuZWRlcmxhbmRzcG9ydHVndcOqc9ei15HXqNeZ16rZgdin2LHYs9uMZGVzYXJyb2xsb2NvbWVudGFyaW9lZHVjYWNpw7Nuc2VwdGllbWJyZXJlZ2lzdHJhZG9kaXJlY2Npw7NudWJpY2FjacOzbnB1YmxpY2lkYWRyZXNwdWVzdGFzcmVzdWx0YWRvc2ltcG9ydGFudGVyZXNlcnZhZG9zYXJ0w61jdWxvc2RpZmVyZW50ZXNzaWd1aWVudGVzcmVww7pibGljYXNpdHVhY2nDs25taW5pc3RlcmlvcHJpdmFjaWRhZGRpcmVjdG9yaW9mb3JtYWNpw7NucG9ibGFjacOzbnByZXNpZGVudGVjb250ZW5pZG9zYWNjZXNvcmlvc3RlY2hub3JhdGlwZXJzb25hbGVzY2F0ZWdvcsOtYWVzcGVjaWFsZXNkaXNwb25pYmxlYWN0dWFsaWRhZHJlZmVyZW5jaWF2YWxsYWRvbGlkYmlibGlvdGVjYXJlbGFjaW9uZXNjYWxlbmRhcmlvcG9sw610aWNhc2FudGVyaW9yZXNkb2N1bWVudG9zbmF0dXJhbGV6YW1hdGVyaWFsZXNkaWZlcmVuY2lhZWNvbsOzbWljYXRyYW5zcG9ydGVyb2Ryw61ndWV6cGFydGljaXBhcmVuY3VlbnRyYW5kaXNjdXNpw7NuZXN0cnVjdHVyYWZ1bmRhY2nDs25mcmVjdWVudGVzcGVybWFuZW50ZXRvdGFsbWVudGXQvNC+0LbQvdC+0LHRg9C00LXRgtC80L7QttC10YLQstGA0LXQvNGP0YLQsNC60LbQtdGH0YLQvtCx0YvQsdC+0LvQtdC10L7Rh9C10L3RjNGN0YLQvtCz0L7QutC+0LPQtNCw0L/QvtGB0LvQtdCy0YHQtdCz0L7RgdCw0LnRgtC10YfQtdGA0LXQt9C80L7Qs9GD0YLRgdCw0LnRgtCw0LbQuNC30L3QuNC80LXQttC00YPQsdGD0LTRg9GC0J/QvtC40YHQutC30LTQtdGB0YzQstC40LTQtdC+0YHQstGP0LfQuNC90YPQttC90L7RgdCy0L7QtdC50LvRjtC00LXQudC/0L7RgNC90L7QvNC90L7Qs9C+0LTQtdGC0LXQudGB0LLQvtC40YXQv9GA0LDQstCw0YLQsNC60L7QudC80LXRgdGC0L7QuNC80LXQtdGC0LbQuNC30L3RjNC+0LTQvdC+0LnQu9GD0YfRiNC10L/QtdGA0LXQtNGH0LDRgdGC0LjRh9Cw0YHRgtGM0YDQsNCx0L7RgtC90L7QstGL0YXQv9GA0LDQstC+0YHQvtCx0L7QudC/0L7RgtC+0LzQvNC10L3QtdC10YfQuNGB0LvQtdC90L7QstGL0LXRg9GB0LvRg9Cz0L7QutC+0LvQvtC90LDQt9Cw0LTRgtCw0LrQvtC10YLQvtCz0LTQsNC/0L7Rh9GC0LjQn9C+0YHQu9C10YLQsNC60LjQtdC90L7QstGL0LnRgdGC0L7QuNGC0YLQsNC60LjRhdGB0YDQsNC30YPQodCw0L3QutGC0YTQvtGA0YPQvNCa0L7Qs9C00LDQutC90LjQs9C40YHQu9C+0LLQsNC90LDRiNC10LnQvdCw0LnRgtC40YHQstC+0LjQvNGB0LLRj9C30YzQu9GO0LHQvtC50YfQsNGB0YLQvtGB0YDQtdC00LjQmtGA0L7QvNC10KTQvtGA0YPQvNGA0YvQvdC60LXRgdGC0LDQu9C40L/QvtC40YHQutGC0YvRgdGP0YfQvNC10YHRj9GG0YbQtdC90YLRgNGC0YDRg9C00LDRgdCw0LzRi9GF0YDRi9C90LrQsNCd0L7QstGL0LnRh9Cw0YHQvtCy0LzQtdGB0YLQsNGE0LjQu9GM0LzQvNCw0YDRgtCw0YHRgtGA0LDQvdC80LXRgdGC0LXRgtC10LrRgdGC0L3QsNGI0LjRhdC80LjQvdGD0YLQuNC80LXQvdC40LjQvNC10Y7RgtC90L7QvNC10YDQs9C+0YDQvtC00YHQsNC80L7QvNGN0YLQvtC80YPQutC+0L3RhtC10YHQstC+0LXQvNC60LDQutC+0LnQkNGA0YXQuNCy2YXZhtiq2K/Zidil2LHYs9in2YTYsdiz2KfZhNip2KfZhNi52KfZhdmD2KrYqNmH2KfYqNix2KfZhdis2KfZhNmK2YjZhdin2YTYtdmI2LHYrNiv2YrYr9ip2KfZhNi52LbZiNil2LbYp9mB2KnYp9mE2YLYs9mF2KfZhNi52KfYqNiq2K3ZhdmK2YTZhdmE2YHYp9iq2YXZhNiq2YLZidiq2LnYr9mK2YTYp9mE2LTYudix2KPYrtio2KfYsdiq2LfZiNmK2LHYudmE2YrZg9mF2KXYsdmB2KfZgti32YTYqNin2KrYp9mE2YTYutip2KrYsdiq2YrYqNin2YTZhtin2LPYp9mE2LTZitiu2YXZhtiq2K/Zitin2YTYudix2KjYp9mE2YLYtdi12KfZgdmE2KfZhdi52YTZitmH2KfYqtit2K/Zitir2KfZhNmE2YfZhdin2YTYudmF2YTZhdmD2KrYqNip2YrZhdmD2YbZg9in2YTYt9mB2YTZgdmK2K/ZitmI2KXYr9in2LHYqdiq2KfYsdmK2K7Yp9mE2LXYrdip2KrYs9is2YrZhNin2YTZiNmC2KrYudmG2K/Zhdin2YXYr9mK2YbYqdiq2LXZhdmK2YXYo9ix2LTZitmB2KfZhNiw2YrZhti52LHYqNmK2KnYqNmI2KfYqNip2KPZhNi52KfYqNin2YTYs9mB2LHZhdi02KfZg9mE2KrYudin2YTZidin2YTYo9mI2YTYp9mE2LPZhtip2KzYp9mF2LnYqdin2YTYtdit2YHYp9mE2K/ZitmG2YPZhNmF2KfYqtin2YTYrtin2LXYp9mE2YXZhNmB2KPYudi22KfYodmD2KrYp9io2KnYp9mE2K7Zitix2LHYs9in2KbZhNin2YTZgtmE2KjYp9mE2KPYr9io2YXZgtin2LfYudmF2LHYp9iz2YTZhdmG2LfZgtip2KfZhNmD2KrYqNin2YTYsdis2YTYp9i02KrYsdmD2KfZhNmC2K/ZhdmK2LnYt9mK2YNzQnlUYWdOYW1lKC5qcGciIGFsdD0iMXB4IHNvbGlkICMuZ2lmIiBhbHQ9InRyYW5zcGFyZW50aW5mb3JtYXRpb25hcHBsaWNhdGlvbiIgb25jbGljaz0iZXN0YWJsaXNoZWRhZHZlcnRpc2luZy5wbmciIGFsdD0iZW52aXJvbm1lbnRwZXJmb3JtYW5jZWFwcHJvcHJpYXRlJmFtcDttZGFzaDtpbW1lZGlhdGVseTwvc3Ryb25nPjwvcmF0aGVyIHRoYW50ZW1wZXJhdHVyZWRldmVsb3BtZW50Y29tcGV0aXRpb25wbGFjZWhvbGRlcnZpc2liaWxpdHk6Y29weXJpZ2h0Ij4wIiBoZWlnaHQ9ImV2ZW4gdGhvdWdocmVwbGFjZW1lbnRkZXN0aW5hdGlvbkNvcnBvcmF0aW9uPHVsIGNsYXNzPSJBc3NvY2lhdGlvbmluZGl2aWR1YWxzcGVyc3BlY3RpdmVzZXRUaW1lb3V0KHVybChodHRwOi8vbWF0aGVtYXRpY3NtYXJnaW4tdG9wOmV2ZW50dWFsbHkgZGVzY3JpcHRpb24pIG5vLXJlcGVhdGNvbGxlY3Rpb25zLkpQR3x0aHVtYnxwYXJ0aWNpcGF0ZS9oZWFkPjxib2R5ZmxvYXQ6bGVmdDs8bGkgY2xhc3M9Imh1bmRyZWRzIG9mCgpIb3dldmVyLCBjb21wb3NpdGlvbmNsZWFyOmJvdGg7Y29vcGVyYXRpb253aXRoaW4gdGhlIGxhYmVsIGZvcj0iYm9yZGVyLXRvcDpOZXcgWmVhbGFuZHJlY29tbWVuZGVkcGhvdG9ncmFwaHlpbnRlcmVzdGluZyZsdDtzdXAmZ3Q7Y29udHJvdmVyc3lOZXRoZXJsYW5kc2FsdGVybmF0aXZlbWF4bGVuZ3RoPSJzd2l0emVybGFuZERldmVsb3BtZW50ZXNzZW50aWFsbHkKCkFsdGhvdWdoIDwvdGV4dGFyZWE+dGh1bmRlcmJpcmRyZXByZXNlbnRlZCZhbXA7bmRhc2g7c3BlY3VsYXRpb25jb21tdW5pdGllc2xlZ2lzbGF0aW9uZWxlY3Ryb25pY3MKCTxkaXYgaWQ9ImlsbHVzdHJhdGVkZW5naW5lZXJpbmd0ZXJyaXRvcmllc2F1dGhvcml0aWVzZGlzdHJpYnV0ZWQ2IiBoZWlnaHQ9InNhbnMtc2VyaWY7Y2FwYWJsZSBvZiBkaXNhcHBlYXJlZGludGVyYWN0aXZlbG9va2luZyBmb3JpdCB3b3VsZCBiZUFmZ2hhbmlzdGFud2FzIGNyZWF0ZWRNYXRoLmZsb29yKHN1cnJvdW5kaW5nY2FuIGFsc28gYmVvYnNlcnZhdGlvbm1haW50ZW5hbmNlZW5jb3VudGVyZWQ8aDIgY2xhc3M9Im1vcmUgcmVjZW50aXQgaGFzIGJlZW5pbnZhc2lvbiBvZikuZ2V0VGltZSgpZnVuZGFtZW50YWxEZXNwaXRlIHRoZSI+PGRpdiBpZD0iaW5zcGlyYXRpb25leGFtaW5hdGlvbnByZXBhcmF0aW9uZXhwbGFuYXRpb248aW5wdXQgaWQ9IjwvYT48L3NwYW4+dmVyc2lvbnMgb2ZpbnN0cnVtZW50c2JlZm9yZSB0aGUgID0gJ2h0dHA6Ly9EZXNjcmlwdGlvbnJlbGF0aXZlbHkgLnN1YnN0cmluZyhlYWNoIG9mIHRoZWV4cGVyaW1lbnRzaW5mbHVlbnRpYWxpbnRlZ3JhdGlvbm1hbnkgcGVvcGxlZHVlIHRvIHRoZSBjb21iaW5hdGlvbmRvIG5vdCBoYXZlTWlkZGxlIEVhc3Q8bm9zY3JpcHQ+PGNvcHlyaWdodCIgcGVyaGFwcyB0aGVpbnN0aXR1dGlvbmluIERlY2VtYmVyYXJyYW5nZW1lbnRtb3N0IGZhbW91c3BlcnNvbmFsaXR5Y3JlYXRpb24gb2ZsaW1pdGF0aW9uc2V4Y2x1c2l2ZWx5c292ZXJlaWdudHktY29udGVudCI+Cjx0ZCBjbGFzcz0idW5kZXJncm91bmRwYXJhbGxlbCB0b2RvY3RyaW5lIG9mb2NjdXBpZWQgYnl0ZXJtaW5vbG9neVJlbmFpc3NhbmNlYSBudW1iZXIgb2ZzdXBwb3J0IGZvcmV4cGxvcmF0aW9ucmVjb2duaXRpb25wcmVkZWNlc3NvcjxpbWcgc3JjPSIvPGgxIGNsYXNzPSJwdWJsaWNhdGlvbm1heSBhbHNvIGJlc3BlY2lhbGl6ZWQ8L2ZpZWxkc2V0PnByb2dyZXNzaXZlbWlsbGlvbnMgb2ZzdGF0ZXMgdGhhdGVuZm9yY2VtZW50YXJvdW5kIHRoZSBvbmUgYW5vdGhlci5wYXJlbnROb2RlYWdyaWN1bHR1cmVBbHRlcm5hdGl2ZXJlc2VhcmNoZXJzdG93YXJkcyB0aGVNb3N0IG9mIHRoZW1hbnkgb3RoZXIgKGVzcGVjaWFsbHk8dGQgd2lkdGg9Ijt3aWR0aDoxMDAlaW5kZXBlbmRlbnQ8aDMgY2xhc3M9IiBvbmNoYW5nZT0iKS5hZGRDbGFzcyhpbnRlcmFjdGlvbk9uZSBvZiB0aGUgZGF1Z2h0ZXIgb2ZhY2Nlc3Nvcmllc2JyYW5jaGVzIG9mDQo8ZGl2IGlkPSJ0aGUgbGFyZ2VzdGRlY2xhcmF0aW9ucmVndWxhdGlvbnNJbmZvcm1hdGlvbnRyYW5zbGF0aW9uZG9jdW1lbnRhcnlpbiBvcmRlciB0byI+CjxoZWFkPgo8IiBoZWlnaHQ9IjFhY3Jvc3MgdGhlIG9yaWVudGF0aW9uKTs8L3NjcmlwdD5pbXBsZW1lbnRlZGNhbiBiZSBzZWVudGhlcmUgd2FzIGFkZW1vbnN0cmF0ZWNvbnRhaW5lciI+Y29ubmVjdGlvbnN0aGUgQnJpdGlzaHdhcyB3cml0dGVuIWltcG9ydGFudDtweDsgbWFyZ2luLWZvbGxvd2VkIGJ5YWJpbGl0eSB0byBjb21wbGljYXRlZGR1cmluZyB0aGUgaW1taWdyYXRpb25hbHNvIGNhbGxlZDxoNCBjbGFzcz0iZGlzdGluY3Rpb25yZXBsYWNlZCBieWdvdmVybm1lbnRzbG9jYXRpb24gb2ZpbiBOb3ZlbWJlcndoZXRoZXIgdGhlPC9wPgo8L2Rpdj5hY3F1aXNpdGlvbmNhbGxlZCB0aGUgcGVyc2VjdXRpb25kZXNpZ25hdGlvbntmb250LXNpemU6YXBwZWFyZWQgaW5pbnZlc3RpZ2F0ZWV4cGVyaWVuY2VkbW9zdCBsaWtlbHl3aWRlbHkgdXNlZGRpc2N1c3Npb25zcHJlc2VuY2Ugb2YgKGRvY3VtZW50LmV4dGVuc2l2ZWx5SXQgaGFzIGJlZW5pdCBkb2VzIG5vdGNvbnRyYXJ5IHRvaW5oYWJpdGFudHNpbXByb3ZlbWVudHNjaG9sYXJzaGlwY29uc3VtcHRpb25pbnN0cnVjdGlvbmZvciBleGFtcGxlb25lIG9yIG1vcmVweDsgcGFkZGluZ3RoZSBjdXJyZW50YSBzZXJpZXMgb2ZhcmUgdXN1YWxseXJvbGUgaW4gdGhlcHJldmlvdXNseSBkZXJpdmF0aXZlc2V2aWRlbmNlIG9mZXhwZXJpZW5jZXNjb2xvcnNjaGVtZXN0YXRlZCB0aGF0Y2VydGlmaWNhdGU8L2E+PC9kaXY+CiBzZWxlY3RlZD0iaGlnaCBzY2hvb2xyZXNwb25zZSB0b2NvbWZvcnRhYmxlYWRvcHRpb24gb2Z0aHJlZSB5ZWFyc3RoZSBjb3VudHJ5aW4gRmVicnVhcnlzbyB0aGF0IHRoZXBlb3BsZSB3aG8gcHJvdmlkZWQgYnk8cGFyYW0gbmFtZWFmZmVjdGVkIGJ5aW4gdGVybXMgb2ZhcHBvaW50bWVudElTTy04ODU5LTEid2FzIGJvcm4gaW5oaXN0b3JpY2FsIHJlZ2FyZGVkIGFzbWVhc3VyZW1lbnRpcyBiYXNlZCBvbiBhbmQgb3RoZXIgOiBmdW5jdGlvbihzaWduaWZpY2FudGNlbGVicmF0aW9udHJhbnNtaXR0ZWQvanMvanF1ZXJ5LmlzIGtub3duIGFzdGhlb3JldGljYWwgdGFiaW5kZXg9Iml0IGNvdWxkIGJlPG5vc2NyaXB0PgpoYXZpbmcgYmVlbg0KPGhlYWQ+DQo8ICZxdW90O1RoZSBjb21waWxhdGlvbmhlIGhhZCBiZWVucHJvZHVjZWQgYnlwaGlsb3NvcGhlcmNvbnN0cnVjdGVkaW50ZW5kZWQgdG9hbW9uZyBvdGhlcmNvbXBhcmVkIHRvdG8gc2F5IHRoYXRFbmdpbmVlcmluZ2EgZGlmZmVyZW50cmVmZXJyZWQgdG9kaWZmZXJlbmNlc2JlbGllZiB0aGF0cGhvdG9ncmFwaHNpZGVudGlmeWluZ0hpc3Rvcnkgb2YgUmVwdWJsaWMgb2ZuZWNlc3NhcmlseXByb2JhYmlsaXR5dGVjaG5pY2FsbHlsZWF2aW5nIHRoZXNwZWN0YWN1bGFyZnJhY3Rpb24gb2ZlbGVjdHJpY2l0eWhlYWQgb2YgdGhlcmVzdGF1cmFudHNwYXJ0bmVyc2hpcGVtcGhhc2lzIG9ubW9zdCByZWNlbnRzaGFyZSB3aXRoIHNheWluZyB0aGF0ZmlsbGVkIHdpdGhkZXNpZ25lZCB0b2l0IGlzIG9mdGVuIj48L2lmcmFtZT5hcyBmb2xsb3dzOm1lcmdlZCB3aXRodGhyb3VnaCB0aGVjb21tZXJjaWFsIHBvaW50ZWQgb3V0b3Bwb3J0dW5pdHl2aWV3IG9mIHRoZXJlcXVpcmVtZW50ZGl2aXNpb24gb2Zwcm9ncmFtbWluZ2hlIHJlY2VpdmVkc2V0SW50ZXJ2YWwiPjwvc3Bhbj48L2luIE5ldyBZb3JrYWRkaXRpb25hbCBjb21wcmVzc2lvbgoKPGRpdiBpZD0iaW5jb3Jwb3JhdGU7PC9zY3JpcHQ+PGF0dGFjaEV2ZW50YmVjYW1lIHRoZSAiIHRhcmdldD0iX2NhcnJpZWQgb3V0U29tZSBvZiB0aGVzY2llbmNlIGFuZHRoZSB0aW1lIG9mQ29udGFpbmVyIj5tYWludGFpbmluZ0NocmlzdG9waGVyTXVjaCBvZiB0aGV3cml0aW5ncyBvZiIgaGVpZ2h0PSIyc2l6ZSBvZiB0aGV2ZXJzaW9uIG9mIG1peHR1cmUgb2YgYmV0d2VlbiB0aGVFeGFtcGxlcyBvZmVkdWNhdGlvbmFsY29tcGV0aXRpdmUgb25zdWJtaXQ9ImRpcmVjdG9yIG9mZGlzdGluY3RpdmUvRFREIFhIVE1MIHJlbGF0aW5nIHRvdGVuZGVuY3kgdG9wcm92aW5jZSBvZndoaWNoIHdvdWxkZGVzcGl0ZSB0aGVzY2llbnRpZmljIGxlZ2lzbGF0dXJlLmlubmVySFRNTCBhbGxlZ2F0aW9uc0FncmljdWx0dXJld2FzIHVzZWQgaW5hcHByb2FjaCB0b2ludGVsbGlnZW50eWVhcnMgbGF0ZXIsc2Fucy1zZXJpZmRldGVybWluaW5nUGVyZm9ybWFuY2VhcHBlYXJhbmNlcywgd2hpY2ggaXMgZm91bmRhdGlvbnNhYmJyZXZpYXRlZGhpZ2hlciB0aGFucyBmcm9tIHRoZSBpbmRpdmlkdWFsIGNvbXBvc2VkIG9mc3VwcG9zZWQgdG9jbGFpbXMgdGhhdGF0dHJpYnV0aW9uZm9udC1zaXplOjFlbGVtZW50cyBvZkhpc3RvcmljYWwgaGlzIGJyb3RoZXJhdCB0aGUgdGltZWFubml2ZXJzYXJ5Z292ZXJuZWQgYnlyZWxhdGVkIHRvIHVsdGltYXRlbHkgaW5ub3ZhdGlvbnNpdCBpcyBzdGlsbGNhbiBvbmx5IGJlZGVmaW5pdGlvbnN0b0dNVFN0cmluZ0EgbnVtYmVyIG9maW1nIGNsYXNzPSJFdmVudHVhbGx5LHdhcyBjaGFuZ2Vkb2NjdXJyZWQgaW5uZWlnaGJvcmluZ2Rpc3Rpbmd1aXNod2hlbiBoZSB3YXNpbnRyb2R1Y2luZ3RlcnJlc3RyaWFsTWFueSBvZiB0aGVhcmd1ZXMgdGhhdGFuIEFtZXJpY2FuY29ucXVlc3Qgb2Z3aWRlc3ByZWFkIHdlcmUga2lsbGVkc2NyZWVuIGFuZCBJbiBvcmRlciB0b2V4cGVjdGVkIHRvZGVzY2VuZGFudHNhcmUgbG9jYXRlZGxlZ2lzbGF0aXZlZ2VuZXJhdGlvbnMgYmFja2dyb3VuZG1vc3QgcGVvcGxleWVhcnMgYWZ0ZXJ0aGVyZSBpcyBub3RoZSBoaWdoZXN0ZnJlcXVlbnRseSB0aGV5IGRvIG5vdGFyZ3VlZCB0aGF0c2hvd2VkIHRoYXRwcmVkb21pbmFudHRoZW9sb2dpY2FsYnkgdGhlIHRpbWVjb25zaWRlcmluZ3Nob3J0LWxpdmVkPC9zcGFuPjwvYT5jYW4gYmUgdXNlZHZlcnkgbGl0dGxlb25lIG9mIHRoZSBoYWQgYWxyZWFkeWludGVycHJldGVkY29tbXVuaWNhdGVmZWF0dXJlcyBvZmdvdmVybm1lbnQsPC9ub3NjcmlwdD5lbnRlcmVkIHRoZSIgaGVpZ2h0PSIzSW5kZXBlbmRlbnRwb3B1bGF0aW9uc2xhcmdlLXNjYWxlLiBBbHRob3VnaCB1c2VkIGluIHRoZWRlc3RydWN0aW9ucG9zc2liaWxpdHlzdGFydGluZyBpbnR3byBvciBtb3JlZXhwcmVzc2lvbnNzdWJvcmRpbmF0ZWxhcmdlciB0aGFuaGlzdG9yeSBhbmQ8L29wdGlvbj4NCkNvbnRpbmVudGFsZWxpbWluYXRpbmd3aWxsIG5vdCBiZXByYWN0aWNlIG9maW4gZnJvbnQgb2ZzaXRlIG9mIHRoZWVuc3VyZSB0aGF0dG8gY3JlYXRlIGFtaXNzaXNzaXBwaXBvdGVudGlhbGx5b3V0c3RhbmRpbmdiZXR0ZXIgdGhhbndoYXQgaXMgbm93c2l0dWF0ZWQgaW5tZXRhIG5hbWU9IlRyYWRpdGlvbmFsc3VnZ2VzdGlvbnNUcmFuc2xhdGlvbnRoZSBmb3JtIG9mYXRtb3NwaGVyaWNpZGVvbG9naWNhbGVudGVycHJpc2VzY2FsY3VsYXRpbmdlYXN0IG9mIHRoZXJlbW5hbnRzIG9mcGx1Z2luc3BhZ2UvaW5kZXgucGhwP3JlbWFpbmVkIGludHJhbnNmb3JtZWRIZSB3YXMgYWxzb3dhcyBhbHJlYWR5c3RhdGlzdGljYWxpbiBmYXZvciBvZk1pbmlzdHJ5IG9mbW92ZW1lbnQgb2Zmb3JtdWxhdGlvbmlzIHJlcXVpcmVkPGxpbmsgcmVsPSJUaGlzIGlzIHRoZSA8YSBocmVmPSIvcG9wdWxhcml6ZWRpbnZvbHZlZCBpbmFyZSB1c2VkIHRvYW5kIHNldmVyYWxtYWRlIGJ5IHRoZXNlZW1zIHRvIGJlbGlrZWx5IHRoYXRQYWxlc3Rpbmlhbm5hbWVkIGFmdGVyaXQgaGFkIGJlZW5tb3N0IGNvbW1vbnRvIHJlZmVyIHRvYnV0IHRoaXMgaXNjb25zZWN1dGl2ZXRlbXBvcmFyaWx5SW4gZ2VuZXJhbCxjb252ZW50aW9uc3Rha2VzIHBsYWNlc3ViZGl2aXNpb250ZXJyaXRvcmlhbG9wZXJhdGlvbmFscGVybWFuZW50bHl3YXMgbGFyZ2VseW91dGJyZWFrIG9maW4gdGhlIHBhc3Rmb2xsb3dpbmcgYSB4bWxuczpvZz0iPjxhIGNsYXNzPSJjbGFzcz0idGV4dENvbnZlcnNpb24gbWF5IGJlIHVzZWRtYW51ZmFjdHVyZWFmdGVyIGJlaW5nY2xlYXJmaXgiPgpxdWVzdGlvbiBvZndhcyBlbGVjdGVkdG8gYmVjb21lIGFiZWNhdXNlIG9mIHNvbWUgcGVvcGxlaW5zcGlyZWQgYnlzdWNjZXNzZnVsIGEgdGltZSB3aGVubW9yZSBjb21tb25hbW9uZ3N0IHRoZWFuIG9mZmljaWFsd2lkdGg6MTAwJTt0ZWNobm9sb2d5LHdhcyBhZG9wdGVkdG8ga2VlcCB0aGVzZXR0bGVtZW50c2xpdmUgYmlydGhzaW5kZXguaHRtbCJDb25uZWN0aWN1dGFzc2lnbmVkIHRvJmFtcDt0aW1lczthY2NvdW50IGZvcmFsaWduPXJpZ2h0dGhlIGNvbXBhbnlhbHdheXMgYmVlbnJldHVybmVkIHRvaW52b2x2ZW1lbnRCZWNhdXNlIHRoZXRoaXMgcGVyaW9kIiBuYW1lPSJxIiBjb25maW5lZCB0b2EgcmVzdWx0IG9mdmFsdWU9IiIgLz5pcyBhY3R1YWxseUVudmlyb25tZW50DQo8L2hlYWQ+DQpDb252ZXJzZWx5LD4KPGRpdiBpZD0iMCIgd2lkdGg9IjFpcyBwcm9iYWJseWhhdmUgYmVjb21lY29udHJvbGxpbmd0aGUgcHJvYmxlbWNpdGl6ZW5zIG9mcG9saXRpY2lhbnNyZWFjaGVkIHRoZWFzIGVhcmx5IGFzOm5vbmU7IG92ZXI8dGFibGUgY2VsbHZhbGlkaXR5IG9mZGlyZWN0bHkgdG9vbm1vdXNlZG93bndoZXJlIGl0IGlzd2hlbiBpdCB3YXNtZW1iZXJzIG9mIHJlbGF0aW9uIHRvYWNjb21tb2RhdGVhbG9uZyB3aXRoIEluIHRoZSBsYXRldGhlIEVuZ2xpc2hkZWxpY2lvdXMiPnRoaXMgaXMgbm90dGhlIHByZXNlbnRpZiB0aGV5IGFyZWFuZCBmaW5hbGx5YSBtYXR0ZXIgb2YNCgk8L2Rpdj4NCg0KPC9zY3JpcHQ+ZmFzdGVyIHRoYW5tYWpvcml0eSBvZmFmdGVyIHdoaWNoY29tcGFyYXRpdmV0byBtYWludGFpbmltcHJvdmUgdGhlYXdhcmRlZCB0aGVlciIgY2xhc3M9ImZyYW1lYm9yZGVycmVzdG9yYXRpb25pbiB0aGUgc2FtZWFuYWx5c2lzIG9mdGhlaXIgZmlyc3REdXJpbmcgdGhlIGNvbnRpbmVudGFsc2VxdWVuY2Ugb2ZmdW5jdGlvbigpe2ZvbnQtc2l6ZTogd29yayBvbiB0aGU8L3NjcmlwdD4KPGJlZ2lucyB3aXRoamF2YXNjcmlwdDpjb25zdGl0dWVudHdhcyBmb3VuZGVkZXF1aWxpYnJpdW1hc3N1bWUgdGhhdGlzIGdpdmVuIGJ5bmVlZHMgdG8gYmVjb29yZGluYXRlc3RoZSB2YXJpb3VzYXJlIHBhcnQgb2Zvbmx5IGluIHRoZXNlY3Rpb25zIG9maXMgYSBjb21tb250aGVvcmllcyBvZmRpc2NvdmVyaWVzYXNzb2NpYXRpb25lZGdlIG9mIHRoZXN0cmVuZ3RoIG9mcG9zaXRpb24gaW5wcmVzZW50LWRheXVuaXZlcnNhbGx5dG8gZm9ybSB0aGVidXQgaW5zdGVhZGNvcnBvcmF0aW9uYXR0YWNoZWQgdG9pcyBjb21tb25seXJlYXNvbnMgZm9yICZxdW90O3RoZSBjYW4gYmUgbWFkZXdhcyBhYmxlIHRvd2hpY2ggbWVhbnNidXQgZGlkIG5vdG9uTW91c2VPdmVyYXMgcG9zc2libGVvcGVyYXRlZCBieWNvbWluZyBmcm9tdGhlIHByaW1hcnlhZGRpdGlvbiBvZmZvciBzZXZlcmFsdHJhbnNmZXJyZWRhIHBlcmlvZCBvZmFyZSBhYmxlIHRvaG93ZXZlciwgaXRzaG91bGQgaGF2ZW11Y2ggbGFyZ2VyCgk8L3NjcmlwdD5hZG9wdGVkIHRoZXByb3BlcnR5IG9mZGlyZWN0ZWQgYnllZmZlY3RpdmVseXdhcyBicm91Z2h0Y2hpbGRyZW4gb2ZQcm9ncmFtbWluZ2xvbmdlciB0aGFubWFudXNjcmlwdHN3YXIgYWdhaW5zdGJ5IG1lYW5zIG9mYW5kIG1vc3Qgb2ZzaW1pbGFyIHRvIHByb3ByaWV0YXJ5b3JpZ2luYXRpbmdwcmVzdGlnaW91c2dyYW1tYXRpY2FsZXhwZXJpZW5jZS50byBtYWtlIHRoZUl0IHdhcyBhbHNvaXMgZm91bmQgaW5jb21wZXRpdG9yc2luIHRoZSBVLlMucmVwbGFjZSB0aGVicm91Z2h0IHRoZWNhbGN1bGF0aW9uZmFsbCBvZiB0aGV0aGUgZ2VuZXJhbHByYWN0aWNhbGx5aW4gaG9ub3Igb2ZyZWxlYXNlZCBpbnJlc2lkZW50aWFsYW5kIHNvbWUgb2ZraW5nIG9mIHRoZXJlYWN0aW9uIHRvMXN0IEVhcmwgb2ZjdWx0dXJlIGFuZHByaW5jaXBhbGx5PC90aXRsZT4KICB0aGV5IGNhbiBiZWJhY2sgdG8gdGhlc29tZSBvZiBoaXNleHBvc3VyZSB0b2FyZSBzaW1pbGFyZm9ybSBvZiB0aGVhZGRGYXZvcml0ZWNpdGl6ZW5zaGlwcGFydCBpbiB0aGVwZW9wbGUgd2l0aGluIHByYWN0aWNldG8gY29udGludWUmYW1wO21pbnVzO2FwcHJvdmVkIGJ5IHRoZSBmaXJzdCBhbGxvd2VkIHRoZWFuZCBmb3IgdGhlZnVuY3Rpb25pbmdwbGF5aW5nIHRoZXNvbHV0aW9uIHRvaGVpZ2h0PSIwIiBpbiBoaXMgYm9va21vcmUgdGhhbiBhZm9sbG93cyB0aGVjcmVhdGVkIHRoZXByZXNlbmNlIGluJm5ic3A7PC90ZD5uYXRpb25hbGlzdHRoZSBpZGVhIG9mYSBjaGFyYWN0ZXJ3ZXJlIGZvcmNlZCBjbGFzcz0iYnRuZGF5cyBvZiB0aGVmZWF0dXJlZCBpbnNob3dpbmcgdGhlaW50ZXJlc3QgaW5pbiBwbGFjZSBvZnR1cm4gb2YgdGhldGhlIGhlYWQgb2ZMb3JkIG9mIHRoZXBvbGl0aWNhbGx5aGFzIGl0cyBvd25FZHVjYXRpb25hbGFwcHJvdmFsIG9mc29tZSBvZiB0aGVlYWNoIG90aGVyLGJlaGF2aW9yIG9mYW5kIGJlY2F1c2VhbmQgYW5vdGhlcmFwcGVhcmVkIG9ucmVjb3JkZWQgaW5ibGFjayZxdW90O21heSBpbmNsdWRldGhlIHdvcmxkJ3NjYW4gbGVhZCB0b3JlZmVycyB0byBhYm9yZGVyPSIwIiBnb3Zlcm5tZW50IHdpbm5pbmcgdGhlcmVzdWx0ZWQgaW4gd2hpbGUgdGhlIFdhc2hpbmd0b24sdGhlIHN1YmplY3RjaXR5IGluIHRoZT48L2Rpdj4NCgkJcmVmbGVjdCB0aGV0byBjb21wbGV0ZWJlY2FtZSBtb3JlcmFkaW9hY3RpdmVyZWplY3RlZCBieXdpdGhvdXQgYW55aGlzIGZhdGhlcix3aGljaCBjb3VsZGNvcHkgb2YgdGhldG8gaW5kaWNhdGVhIHBvbGl0aWNhbGFjY291bnRzIG9mY29uc3RpdHV0ZXN3b3JrZWQgd2l0aGVyPC9hPjwvbGk+b2YgaGlzIGxpZmVhY2NvbXBhbmllZGNsaWVudFdpZHRocHJldmVudCB0aGVMZWdpc2xhdGl2ZWRpZmZlcmVudGx5dG9nZXRoZXIgaW5oYXMgc2V2ZXJhbGZvciBhbm90aGVydGV4dCBvZiB0aGVmb3VuZGVkIHRoZWUgd2l0aCB0aGUgaXMgdXNlZCBmb3JjaGFuZ2VkIHRoZXVzdWFsbHkgdGhlcGxhY2Ugd2hlcmV3aGVyZWFzIHRoZT4gPGEgaHJlZj0iIj48YSBocmVmPSJ0aGVtc2VsdmVzLGFsdGhvdWdoIGhldGhhdCBjYW4gYmV0cmFkaXRpb25hbHJvbGUgb2YgdGhlYXMgYSByZXN1bHRyZW1vdmVDaGlsZGRlc2lnbmVkIGJ5d2VzdCBvZiB0aGVTb21lIHBlb3BsZXByb2R1Y3Rpb24sc2lkZSBvZiB0aGVuZXdzbGV0dGVyc3VzZWQgYnkgdGhlZG93biB0byB0aGVhY2NlcHRlZCBieWxpdmUgaW4gdGhlYXR0ZW1wdHMgdG9vdXRzaWRlIHRoZWZyZXF1ZW5jaWVzSG93ZXZlciwgaW5wcm9ncmFtbWVyc2F0IGxlYXN0IGluYXBwcm94aW1hdGVhbHRob3VnaCBpdHdhcyBwYXJ0IG9mYW5kIHZhcmlvdXNHb3Zlcm5vciBvZnRoZSBhcnRpY2xldHVybmVkIGludG8+PGEgaHJlZj0iL3RoZSBlY29ub215aXMgdGhlIG1vc3Rtb3N0IHdpZGVseXdvdWxkIGxhdGVyYW5kIHBlcmhhcHNyaXNlIHRvIHRoZW9jY3VycyB3aGVudW5kZXIgd2hpY2hjb25kaXRpb25zLnRoZSB3ZXN0ZXJudGhlb3J5IHRoYXRpcyBwcm9kdWNlZHRoZSBjaXR5IG9maW4gd2hpY2ggaGVzZWVuIGluIHRoZXRoZSBjZW50cmFsYnVpbGRpbmcgb2ZtYW55IG9mIGhpc2FyZWEgb2YgdGhlaXMgdGhlIG9ubHltb3N0IG9mIHRoZW1hbnkgb2YgdGhldGhlIFdlc3Rlcm5UaGVyZSBpcyBub2V4dGVuZGVkIHRvU3RhdGlzdGljYWxjb2xzcGFuPTIgfHNob3J0IHN0b3J5cG9zc2libGUgdG90b3BvbG9naWNhbGNyaXRpY2FsIG9mcmVwb3J0ZWQgdG9hIENocmlzdGlhbmRlY2lzaW9uIHRvaXMgZXF1YWwgdG9wcm9ibGVtcyBvZlRoaXMgY2FuIGJlbWVyY2hhbmRpc2Vmb3IgbW9zdCBvZm5vIGV2aWRlbmNlZWRpdGlvbnMgb2ZlbGVtZW50cyBpbiZxdW90Oy4gVGhlY29tL2ltYWdlcy93aGljaCBtYWtlc3RoZSBwcm9jZXNzcmVtYWlucyB0aGVsaXRlcmF0dXJlLGlzIGEgbWVtYmVydGhlIHBvcHVsYXJ0aGUgYW5jaWVudHByb2JsZW1zIGludGltZSBvZiB0aGVkZWZlYXRlZCBieWJvZHkgb2YgdGhlYSBmZXcgeWVhcnNtdWNoIG9mIHRoZXRoZSB3b3JrIG9mQ2FsaWZvcm5pYSxzZXJ2ZWQgYXMgYWdvdmVybm1lbnQuY29uY2VwdHMgb2Ztb3ZlbWVudCBpbgkJPGRpdiBpZD0iaXQiIHZhbHVlPSJsYW5ndWFnZSBvZmFzIHRoZXkgYXJlcHJvZHVjZWQgaW5pcyB0aGF0IHRoZWV4cGxhaW4gdGhlZGl2PjwvZGl2PgpIb3dldmVyIHRoZWxlYWQgdG8gdGhlCTxhIGhyZWY9Ii93YXMgZ3JhbnRlZHBlb3BsZSBoYXZlY29udGludWFsbHl3YXMgc2VlbiBhc2FuZCByZWxhdGVkdGhlIHJvbGUgb2Zwcm9wb3NlZCBieW9mIHRoZSBiZXN0ZWFjaCBvdGhlci5Db25zdGFudGluZXBlb3BsZSBmcm9tZGlhbGVjdHMgb2Z0byByZXZpc2lvbndhcyByZW5hbWVkYSBzb3VyY2Ugb2Z0aGUgaW5pdGlhbGxhdW5jaGVkIGlucHJvdmlkZSB0aGV0byB0aGUgd2VzdHdoZXJlIHRoZXJlYW5kIHNpbWlsYXJiZXR3ZWVuIHR3b2lzIGFsc28gdGhlRW5nbGlzaCBhbmRjb25kaXRpb25zLHRoYXQgaXQgd2FzZW50aXRsZWQgdG90aGVtc2VsdmVzLnF1YW50aXR5IG9mcmFuc3BhcmVuY3l0aGUgc2FtZSBhc3RvIGpvaW4gdGhlY291bnRyeSBhbmR0aGlzIGlzIHRoZVRoaXMgbGVkIHRvYSBzdGF0ZW1lbnRjb250cmFzdCB0b2xhc3RJbmRleE9mdGhyb3VnaCBoaXNpcyBkZXNpZ25lZHRoZSB0ZXJtIGlzaXMgcHJvdmlkZWRwcm90ZWN0IHRoZW5nPC9hPjwvbGk+VGhlIGN1cnJlbnR0aGUgc2l0ZSBvZnN1YnN0YW50aWFsZXhwZXJpZW5jZSxpbiB0aGUgV2VzdHRoZXkgc2hvdWxkc2xvdmVuxI1pbmFjb21lbnRhcmlvc3VuaXZlcnNpZGFkY29uZGljaW9uZXNhY3RpdmlkYWRlc2V4cGVyaWVuY2lhdGVjbm9sb2fDrWFwcm9kdWNjacOzbnB1bnR1YWNpw7NuYXBsaWNhY2nDs25jb250cmFzZcOxYWNhdGVnb3LDrWFzcmVnaXN0cmFyc2Vwcm9mZXNpb25hbHRyYXRhbWllbnRvcmVnw61zdHJhdGVzZWNyZXRhcsOtYXByaW5jaXBhbGVzcHJvdGVjY2nDs25pbXBvcnRhbnRlc2ltcG9ydGFuY2lhcG9zaWJpbGlkYWRpbnRlcmVzYW50ZWNyZWNpbWllbnRvbmVjZXNpZGFkZXNzdXNjcmliaXJzZWFzb2NpYWNpw7NuZGlzcG9uaWJsZXNldmFsdWFjacOzbmVzdHVkaWFudGVzcmVzcG9uc2FibGVyZXNvbHVjacOzbmd1YWRhbGFqYXJhcmVnaXN0cmFkb3NvcG9ydHVuaWRhZGNvbWVyY2lhbGVzZm90b2dyYWbDrWFhdXRvcmlkYWRlc2luZ2VuaWVyw61hdGVsZXZpc2nDs25jb21wZXRlbmNpYW9wZXJhY2lvbmVzZXN0YWJsZWNpZG9zaW1wbGVtZW50ZWFjdHVhbG1lbnRlbmF2ZWdhY2nDs25jb25mb3JtaWRhZGxpbmUtaGVpZ2h0OmZvbnQtZmFtaWx5OiIgOiAiaHR0cDovL2FwcGxpY2F0aW9uc2xpbmsiIGhyZWY9InNwZWNpZmljYWxseS8vPCFbQ0RBVEFbCk9yZ2FuaXphdGlvbmRpc3RyaWJ1dGlvbjBweDsgaGVpZ2h0OnJlbGF0aW9uc2hpcGRldmljZS13aWR0aDxkaXYgY2xhc3M9IjxsYWJlbCBmb3I9InJlZ2lzdHJhdGlvbjwvbm9zY3JpcHQ+Ci9pbmRleC5odG1sIndpbmRvdy5vcGVuKCAhaW1wb3J0YW50O2FwcGxpY2F0aW9uL2luZGVwZW5kZW5jZS8vd3d3Lmdvb2dsZW9yZ2FuaXphdGlvbmF1dG9jb21wbGV0ZXJlcXVpcmVtZW50c2NvbnNlcnZhdGl2ZTxmb3JtIG5hbWU9ImludGVsbGVjdHVhbG1hcmdpbi1sZWZ0OjE4dGggY2VudHVyeWFuIGltcG9ydGFudGluc3RpdHV0aW9uc2FiYnJldmlhdGlvbjxpbWcgY2xhc3M9Im9yZ2FuaXNhdGlvbmNpdmlsaXphdGlvbjE5dGggY2VudHVyeWFyY2hpdGVjdHVyZWluY29ycG9yYXRlZDIwdGggY2VudHVyeS1jb250YWluZXIiPm1vc3Qgbm90YWJseS8+PC9hPjwvZGl2Pm5vdGlmaWNhdGlvbid1bmRlZmluZWQnKUZ1cnRoZXJtb3JlLGJlbGlldmUgdGhhdGlubmVySFRNTCA9IHByaW9yIHRvIHRoZWRyYW1hdGljYWxseXJlZmVycmluZyB0b25lZ290aWF0aW9uc2hlYWRxdWFydGVyc1NvdXRoIEFmcmljYXVuc3VjY2Vzc2Z1bFBlbm5zeWx2YW5pYUFzIGEgcmVzdWx0LDxodG1sIGxhbmc9IiZsdDsvc3VwJmd0O2RlYWxpbmcgd2l0aHBoaWxhZGVscGhpYWhpc3RvcmljYWxseSk7PC9zY3JpcHQ+CnBhZGRpbmctdG9wOmV4cGVyaW1lbnRhbGdldEF0dHJpYnV0ZWluc3RydWN0aW9uc3RlY2hub2xvZ2llc3BhcnQgb2YgdGhlID1mdW5jdGlvbigpe3N1YnNjcmlwdGlvbmwuZHRkIj4NCjxodGdlb2dyYXBoaWNhbENvbnN0aXR1dGlvbicsIGZ1bmN0aW9uKHN1cHBvcnRlZCBieWFncmljdWx0dXJhbGNvbnN0cnVjdGlvbnB1YmxpY2F0aW9uc2ZvbnQtc2l6ZTogMWEgdmFyaWV0eSBvZjxkaXYgc3R5bGU9IkVuY3ljbG9wZWRpYWlmcmFtZSBzcmM9ImRlbW9uc3RyYXRlZGFjY29tcGxpc2hlZHVuaXZlcnNpdGllc0RlbW9ncmFwaGljcyk7PC9zY3JpcHQ+PGRlZGljYXRlZCB0b2tub3dsZWRnZSBvZnNhdGlzZmFjdGlvbnBhcnRpY3VsYXJseTwvZGl2PjwvZGl2PkVuZ2xpc2ggKFVTKWFwcGVuZENoaWxkKHRyYW5zbWlzc2lvbnMuIEhvd2V2ZXIsIGludGVsbGlnZW5jZSIgdGFiaW5kZXg9ImZsb2F0OnJpZ2h0O0NvbW1vbndlYWx0aHJhbmdpbmcgZnJvbWluIHdoaWNoIHRoZWF0IGxlYXN0IG9uZXJlcHJvZHVjdGlvbmVuY3ljbG9wZWRpYTtmb250LXNpemU6MWp1cmlzZGljdGlvbmF0IHRoYXQgdGltZSI+PGEgY2xhc3M9IkluIGFkZGl0aW9uLGRlc2NyaXB0aW9uK2NvbnZlcnNhdGlvbmNvbnRhY3Qgd2l0aGlzIGdlbmVyYWxseXIiIGNvbnRlbnQ9InJlcHJlc2VudGluZyZsdDttYXRoJmd0O3ByZXNlbnRhdGlvbm9jY2FzaW9uYWxseTxpbWcgd2lkdGg9Im5hdmlnYXRpb24iPmNvbXBlbnNhdGlvbmNoYW1waW9uc2hpcG1lZGlhPSJhbGwiIHZpb2xhdGlvbiBvZnJlZmVyZW5jZSB0b3JldHVybiB0cnVlO1N0cmljdC8vRU4iIHRyYW5zYWN0aW9uc2ludGVydmVudGlvbnZlcmlmaWNhdGlvbkluZm9ybWF0aW9uIGRpZmZpY3VsdGllc0NoYW1waW9uc2hpcGNhcGFiaWxpdGllczwhW2VuZGlmXS0tPn0KPC9zY3JpcHQ+CkNocmlzdGlhbml0eWZvciBleGFtcGxlLFByb2Zlc3Npb25hbHJlc3RyaWN0aW9uc3N1Z2dlc3QgdGhhdHdhcyByZWxlYXNlZChzdWNoIGFzIHRoZXJlbW92ZUNsYXNzKHVuZW1wbG95bWVudHRoZSBBbWVyaWNhbnN0cnVjdHVyZSBvZi9pbmRleC5odG1sIHB1Ymxpc2hlZCBpbnNwYW4gY2xhc3M9IiI+PGEgaHJlZj0iL2ludHJvZHVjdGlvbmJlbG9uZ2luZyB0b2NsYWltZWQgdGhhdGNvbnNlcXVlbmNlczxtZXRhIG5hbWU9Ikd1aWRlIHRvIHRoZW92ZXJ3aGVsbWluZ2FnYWluc3QgdGhlIGNvbmNlbnRyYXRlZCwKLm5vbnRvdWNoIG9ic2VydmF0aW9uczwvYT4KPC9kaXY+CmYgKGRvY3VtZW50LmJvcmRlcjogMXB4IHtmb250LXNpemU6MXRyZWF0bWVudCBvZjAiIGhlaWdodD0iMW1vZGlmaWNhdGlvbkluZGVwZW5kZW5jZWRpdmlkZWQgaW50b2dyZWF0ZXIgdGhhbmFjaGlldmVtZW50c2VzdGFibGlzaGluZ0phdmFTY3JpcHQiIG5ldmVydGhlbGVzc3NpZ25pZmljYW5jZUJyb2FkY2FzdGluZz4mbmJzcDs8L3RkPmNvbnRhaW5lciI+CnN1Y2ggYXMgdGhlIGluZmx1ZW5jZSBvZmEgcGFydGljdWxhcnNyYz0naHR0cDovL25hdmlnYXRpb24iIGhhbGYgb2YgdGhlIHN1YnN0YW50aWFsICZuYnNwOzwvZGl2PmFkdmFudGFnZSBvZmRpc2NvdmVyeSBvZmZ1bmRhbWVudGFsIG1ldHJvcG9saXRhbnRoZSBvcHBvc2l0ZSIgeG1sOmxhbmc9ImRlbGliZXJhdGVseWFsaWduPWNlbnRlcmV2b2x1dGlvbiBvZnByZXNlcnZhdGlvbmltcHJvdmVtZW50c2JlZ2lubmluZyBpbkplc3VzIENocmlzdFB1YmxpY2F0aW9uc2Rpc2FncmVlbWVudHRleHQtYWxpZ246ciwgZnVuY3Rpb24oKXNpbWlsYXJpdGllc2JvZHk+PC9odG1sPmlzIGN1cnJlbnRseWFscGhhYmV0aWNhbGlzIHNvbWV0aW1lc3R5cGU9ImltYWdlL21hbnkgb2YgdGhlIGZsb3c6aGlkZGVuO2F2YWlsYWJsZSBpbmRlc2NyaWJlIHRoZWV4aXN0ZW5jZSBvZmFsbCBvdmVyIHRoZXRoZSBJbnRlcm5ldAk8dWwgY2xhc3M9Imluc3RhbGxhdGlvbm5laWdoYm9yaG9vZGFybWVkIGZvcmNlc3JlZHVjaW5nIHRoZWNvbnRpbnVlcyB0b05vbmV0aGVsZXNzLHRlbXBlcmF0dXJlcwoJCTxhIGhyZWY9ImNsb3NlIHRvIHRoZWV4YW1wbGVzIG9mIGlzIGFib3V0IHRoZShzZWUgYmVsb3cpLiIgaWQ9InNlYXJjaHByb2Zlc3Npb25hbGlzIGF2YWlsYWJsZXRoZSBvZmZpY2lhbAkJPC9zY3JpcHQ+CgoJCTxkaXYgaWQ9ImFjY2VsZXJhdGlvbnRocm91Z2ggdGhlIEhhbGwgb2YgRmFtZWRlc2NyaXB0aW9uc3RyYW5zbGF0aW9uc2ludGVyZmVyZW5jZSB0eXBlPSd0ZXh0L3JlY2VudCB5ZWFyc2luIHRoZSB3b3JsZHZlcnkgcG9wdWxhcntiYWNrZ3JvdW5kOnRyYWRpdGlvbmFsIHNvbWUgb2YgdGhlIGNvbm5lY3RlZCB0b2V4cGxvaXRhdGlvbmVtZXJnZW5jZSBvZmNvbnN0aXR1dGlvbkEgSGlzdG9yeSBvZnNpZ25pZmljYW50IG1hbnVmYWN0dXJlZGV4cGVjdGF0aW9ucz48bm9zY3JpcHQ+PGNhbiBiZSBmb3VuZGJlY2F1c2UgdGhlIGhhcyBub3QgYmVlbm5laWdoYm91cmluZ3dpdGhvdXQgdGhlIGFkZGVkIHRvIHRoZQk8bGkgY2xhc3M9Imluc3RydW1lbnRhbFNvdmlldCBVbmlvbmFja25vd2xlZGdlZHdoaWNoIGNhbiBiZW5hbWUgZm9yIHRoZWF0dGVudGlvbiB0b2F0dGVtcHRzIHRvIGRldmVsb3BtZW50c0luIGZhY3QsIHRoZTxsaSBjbGFzcz0iYWltcGxpY2F0aW9uc3N1aXRhYmxlIGZvcm11Y2ggb2YgdGhlIGNvbG9uaXphdGlvbnByZXNpZGVudGlhbGNhbmNlbEJ1YmJsZSBJbmZvcm1hdGlvbm1vc3Qgb2YgdGhlIGlzIGRlc2NyaWJlZHJlc3Qgb2YgdGhlIG1vcmUgb3IgbGVzc2luIFNlcHRlbWJlckludGVsbGlnZW5jZXNyYz0iaHR0cDovL3B4OyBoZWlnaHQ6IGF2YWlsYWJsZSB0b21hbnVmYWN0dXJlcmh1bWFuIHJpZ2h0c2xpbmsgaHJlZj0iL2F2YWlsYWJpbGl0eXByb3BvcnRpb25hbG91dHNpZGUgdGhlIGFzdHJvbm9taWNhbGh1bWFuIGJlaW5nc25hbWUgb2YgdGhlIGFyZSBmb3VuZCBpbmFyZSBiYXNlZCBvbnNtYWxsZXIgdGhhbmEgcGVyc29uIHdob2V4cGFuc2lvbiBvZmFyZ3VpbmcgdGhhdG5vdyBrbm93biBhc0luIHRoZSBlYXJseWludGVybWVkaWF0ZWRlcml2ZWQgZnJvbVNjYW5kaW5hdmlhbjwvYT48L2Rpdj4NCmNvbnNpZGVyIHRoZWFuIGVzdGltYXRlZHRoZSBOYXRpb25hbDxkaXYgaWQ9InBhZ3Jlc3VsdGluZyBpbmNvbW1pc3Npb25lZGFuYWxvZ291cyB0b2FyZSByZXF1aXJlZC91bD4KPC9kaXY+CndhcyBiYXNlZCBvbmFuZCBiZWNhbWUgYSZuYnNwOyZuYnNwO3QiIHZhbHVlPSIiIHdhcyBjYXB0dXJlZG5vIG1vcmUgdGhhbnJlc3BlY3RpdmVseWNvbnRpbnVlIHRvID4NCjxoZWFkPg0KPHdlcmUgY3JlYXRlZG1vcmUgZ2VuZXJhbGluZm9ybWF0aW9uIHVzZWQgZm9yIHRoZWluZGVwZW5kZW50IHRoZSBJbXBlcmlhbGNvbXBvbmVudCBvZnRvIHRoZSBub3J0aGluY2x1ZGUgdGhlIENvbnN0cnVjdGlvbnNpZGUgb2YgdGhlIHdvdWxkIG5vdCBiZWZvciBpbnN0YW5jZWludmVudGlvbiBvZm1vcmUgY29tcGxleGNvbGxlY3RpdmVseWJhY2tncm91bmQ6IHRleHQtYWxpZ246IGl0cyBvcmlnaW5hbGludG8gYWNjb3VudHRoaXMgcHJvY2Vzc2FuIGV4dGVuc2l2ZWhvd2V2ZXIsIHRoZXRoZXkgYXJlIG5vdHJlamVjdGVkIHRoZWNyaXRpY2lzbSBvZmR1cmluZyB3aGljaHByb2JhYmx5IHRoZXRoaXMgYXJ0aWNsZShmdW5jdGlvbigpe0l0IHNob3VsZCBiZWFuIGFncmVlbWVudGFjY2lkZW50YWxseWRpZmZlcnMgZnJvbUFyY2hpdGVjdHVyZWJldHRlciBrbm93bmFycmFuZ2VtZW50c2luZmx1ZW5jZSBvbmF0dGVuZGVkIHRoZWlkZW50aWNhbCB0b3NvdXRoIG9mIHRoZXBhc3MgdGhyb3VnaHhtbCIgdGl0bGU9IndlaWdodDpib2xkO2NyZWF0aW5nIHRoZWRpc3BsYXk6bm9uZXJlcGxhY2VkIHRoZTxpbWcgc3JjPSIvaWh0dHBzOi8vd3d3LldvcmxkIFdhciBJSXRlc3RpbW9uaWFsc2ZvdW5kIGluIHRoZXJlcXVpcmVkIHRvIGFuZCB0aGF0IHRoZWJldHdlZW4gdGhlIHdhcyBkZXNpZ25lZGNvbnNpc3RzIG9mIGNvbnNpZGVyYWJseXB1Ymxpc2hlZCBieXRoZSBsYW5ndWFnZUNvbnNlcnZhdGlvbmNvbnNpc3RlZCBvZnJlZmVyIHRvIHRoZWJhY2sgdG8gdGhlIGNzcyIgbWVkaWE9IlBlb3BsZSBmcm9tIGF2YWlsYWJsZSBvbnByb3ZlZCB0byBiZXN1Z2dlc3Rpb25zIndhcyBrbm93biBhc3ZhcmlldGllcyBvZmxpa2VseSB0byBiZWNvbXByaXNlZCBvZnN1cHBvcnQgdGhlIGhhbmRzIG9mIHRoZWNvdXBsZWQgd2l0aGNvbm5lY3QgYW5kIGJvcmRlcjpub25lO3BlcmZvcm1hbmNlc2JlZm9yZSBiZWluZ2xhdGVyIGJlY2FtZWNhbGN1bGF0aW9uc29mdGVuIGNhbGxlZHJlc2lkZW50cyBvZm1lYW5pbmcgdGhhdD48bGkgY2xhc3M9ImV2aWRlbmNlIGZvcmV4cGxhbmF0aW9uc2Vudmlyb25tZW50cyI+PC9hPjwvZGl2PndoaWNoIGFsbG93c0ludHJvZHVjdGlvbmRldmVsb3BlZCBieWEgd2lkZSByYW5nZW9uIGJlaGFsZiBvZnZhbGlnbj0idG9wInByaW5jaXBsZSBvZmF0IHRoZSB0aW1lLDwvbm9zY3JpcHQ+DXNhaWQgdG8gaGF2ZWluIHRoZSBmaXJzdHdoaWxlIG90aGVyc2h5cG90aGV0aWNhbHBoaWxvc29waGVyc3Bvd2VyIG9mIHRoZWNvbnRhaW5lZCBpbnBlcmZvcm1lZCBieWluYWJpbGl0eSB0b3dlcmUgd3JpdHRlbnNwYW4gc3R5bGU9ImlucHV0IG5hbWU9InRoZSBxdWVzdGlvbmludGVuZGVkIGZvcnJlamVjdGlvbiBvZmltcGxpZXMgdGhhdGludmVudGVkIHRoZXRoZSBzdGFuZGFyZHdhcyBwcm9iYWJseWxpbmsgYmV0d2VlbnByb2Zlc3NvciBvZmludGVyYWN0aW9uc2NoYW5naW5nIHRoZUluZGlhbiBPY2VhbiBjbGFzcz0ibGFzdHdvcmtpbmcgd2l0aCdodHRwOi8vd3d3LnllYXJzIGJlZm9yZVRoaXMgd2FzIHRoZXJlY3JlYXRpb25hbGVudGVyaW5nIHRoZW1lYXN1cmVtZW50c2FuIGV4dHJlbWVseXZhbHVlIG9mIHRoZXN0YXJ0IG9mIHRoZQo8L3NjcmlwdD4KCmFuIGVmZm9ydCB0b2luY3JlYXNlIHRoZXRvIHRoZSBzb3V0aHNwYWNpbmc9IjAiPnN1ZmZpY2llbnRseXRoZSBFdXJvcGVhbmNvbnZlcnRlZCB0b2NsZWFyVGltZW91dGRpZCBub3QgaGF2ZWNvbnNlcXVlbnRseWZvciB0aGUgbmV4dGV4dGVuc2lvbiBvZmVjb25vbWljIGFuZGFsdGhvdWdoIHRoZWFyZSBwcm9kdWNlZGFuZCB3aXRoIHRoZWluc3VmZmljaWVudGdpdmVuIGJ5IHRoZXN0YXRpbmcgdGhhdGV4cGVuZGl0dXJlczwvc3Bhbj48L2E+CnRob3VnaHQgdGhhdG9uIHRoZSBiYXNpc2NlbGxwYWRkaW5nPWltYWdlIG9mIHRoZXJldHVybmluZyB0b2luZm9ybWF0aW9uLHNlcGFyYXRlZCBieWFzc2Fzc2luYXRlZHMiIGNvbnRlbnQ9ImF1dGhvcml0eSBvZm5vcnRod2VzdGVybjwvZGl2Pgo8ZGl2ICI+PC9kaXY+DQogIGNvbnN1bHRhdGlvbmNvbW11bml0eSBvZnRoZSBuYXRpb25hbGl0IHNob3VsZCBiZXBhcnRpY2lwYW50cyBhbGlnbj0ibGVmdHRoZSBncmVhdGVzdHNlbGVjdGlvbiBvZnN1cGVybmF0dXJhbGRlcGVuZGVudCBvbmlzIG1lbnRpb25lZGFsbG93aW5nIHRoZXdhcyBpbnZlbnRlZGFjY29tcGFueWluZ2hpcyBwZXJzb25hbGF2YWlsYWJsZSBhdHN0dWR5IG9mIHRoZW9uIHRoZSBvdGhlcmV4ZWN1dGlvbiBvZkh1bWFuIFJpZ2h0c3Rlcm1zIG9mIHRoZWFzc29jaWF0aW9uc3Jlc2VhcmNoIGFuZHN1Y2NlZWRlZCBieWRlZmVhdGVkIHRoZWFuZCBmcm9tIHRoZWJ1dCB0aGV5IGFyZWNvbW1hbmRlciBvZnN0YXRlIG9mIHRoZXllYXJzIG9mIGFnZXRoZSBzdHVkeSBvZjx1bCBjbGFzcz0ic3BsYWNlIGluIHRoZXdoZXJlIGhlIHdhczxsaSBjbGFzcz0iZnRoZXJlIGFyZSBub3doaWNoIGJlY2FtZWhlIHB1Ymxpc2hlZGV4cHJlc3NlZCBpbnRvIHdoaWNoIHRoZWNvbW1pc3Npb25lcmZvbnQtd2VpZ2h0OnRlcnJpdG9yeSBvZmV4dGVuc2lvbnMiPlJvbWFuIEVtcGlyZWVxdWFsIHRvIHRoZUluIGNvbnRyYXN0LGhvd2V2ZXIsIGFuZGlzIHR5cGljYWxseWFuZCBoaXMgd2lmZShhbHNvIGNhbGxlZD48dWwgY2xhc3M9ImVmZmVjdGl2ZWx5IGV2b2x2ZWQgaW50b3NlZW0gdG8gaGF2ZXdoaWNoIGlzIHRoZXRoZXJlIHdhcyBub2FuIGV4Y2VsbGVudGFsbCBvZiB0aGVzZWRlc2NyaWJlZCBieUluIHByYWN0aWNlLGJyb2FkY2FzdGluZ2NoYXJnZWQgd2l0aHJlZmxlY3RlZCBpbnN1YmplY3RlZCB0b21pbGl0YXJ5IGFuZHRvIHRoZSBwb2ludGVjb25vbWljYWxseXNldFRhcmdldGluZ2FyZSBhY3R1YWxseXZpY3Rvcnkgb3ZlcigpOzwvc2NyaXB0PmNvbnRpbnVvdXNseXJlcXVpcmVkIGZvcmV2b2x1dGlvbmFyeWFuIGVmZmVjdGl2ZW5vcnRoIG9mIHRoZSwgd2hpY2ggd2FzIGZyb250IG9mIHRoZW9yIG90aGVyd2lzZXNvbWUgZm9ybSBvZmhhZCBub3QgYmVlbmdlbmVyYXRlZCBieWluZm9ybWF0aW9uLnBlcm1pdHRlZCB0b2luY2x1ZGVzIHRoZWRldmVsb3BtZW50LGVudGVyZWQgaW50b3RoZSBwcmV2aW91c2NvbnNpc3RlbnRseWFyZSBrbm93biBhc3RoZSBmaWVsZCBvZnRoaXMgdHlwZSBvZmdpdmVuIHRvIHRoZXRoZSB0aXRsZSBvZmNvbnRhaW5zIHRoZWluc3RhbmNlcyBvZmluIHRoZSBub3J0aGR1ZSB0byB0aGVpcmFyZSBkZXNpZ25lZGNvcnBvcmF0aW9uc3dhcyB0aGF0IHRoZW9uZSBvZiB0aGVzZW1vcmUgcG9wdWxhcnN1Y2NlZWRlZCBpbnN1cHBvcnQgZnJvbWluIGRpZmZlcmVudGRvbWluYXRlZCBieWRlc2lnbmVkIGZvcm93bmVyc2hpcCBvZmFuZCBwb3NzaWJseXN0YW5kYXJkaXplZHJlc3BvbnNlVGV4dHdhcyBpbnRlbmRlZHJlY2VpdmVkIHRoZWFzc3VtZWQgdGhhdGFyZWFzIG9mIHRoZXByaW1hcmlseSBpbnRoZSBiYXNpcyBvZmluIHRoZSBzZW5zZWFjY291bnRzIGZvcmRlc3Ryb3llZCBieWF0IGxlYXN0IHR3b3dhcyBkZWNsYXJlZGNvdWxkIG5vdCBiZVNlY3JldGFyeSBvZmFwcGVhciB0byBiZW1hcmdpbi10b3A6MS9eXHMrfFxzKyQvZ2Upe3Rocm93IGV9O3RoZSBzdGFydCBvZnR3byBzZXBhcmF0ZWxhbmd1YWdlIGFuZHdobyBoYWQgYmVlbm9wZXJhdGlvbiBvZmRlYXRoIG9mIHRoZXJlYWwgbnVtYmVycwk8bGluayByZWw9InByb3ZpZGVkIHRoZXRoZSBzdG9yeSBvZmNvbXBldGl0aW9uc2VuZ2xpc2ggKFVLKWVuZ2xpc2ggKFVTKdCc0L7QvdCz0L7Qu9Ch0YDQv9GB0LrQuNGB0YDQv9GB0LrQuNGB0YDQv9GB0LrQvtmE2LnYsdio2YrYqeato+mrlOS4reaWh+eugOS9k+S4reaWh+e5geS9k+S4reaWh+aciemZkOWFrOWPuOS6uuawkeaUv+W6nOmYv+mHjOW3tOW3tOekvuS8muS4u+S5ieaTjeS9nOezu+e7n+aUv+etluazleinhGluZm9ybWFjacOzbmhlcnJhbWllbnRhc2VsZWN0csOzbmljb2Rlc2NyaXBjacOzbmNsYXNpZmljYWRvc2Nvbm9jaW1pZW50b3B1YmxpY2FjacOzbnJlbGFjaW9uYWRhc2luZm9ybcOhdGljYXJlbGFjaW9uYWRvc2RlcGFydGFtZW50b3RyYWJhamFkb3Jlc2RpcmVjdGFtZW50ZWF5dW50YW1pZW50b21lcmNhZG9MaWJyZWNvbnTDoWN0ZW5vc2hhYml0YWNpb25lc2N1bXBsaW1pZW50b3Jlc3RhdXJhbnRlc2Rpc3Bvc2ljacOzbmNvbnNlY3VlbmNpYWVsZWN0csOzbmljYWFwbGljYWNpb25lc2Rlc2NvbmVjdGFkb2luc3RhbGFjacOzbnJlYWxpemFjacOzbnV0aWxpemFjacOzbmVuY2ljbG9wZWRpYWVuZmVybWVkYWRlc2luc3RydW1lbnRvc2V4cGVyaWVuY2lhc2luc3RpdHVjacOzbnBhcnRpY3VsYXJlc3N1YmNhdGVnb3JpYdGC0L7Qu9GM0LrQvtCg0L7RgdGB0LjQuNGA0LDQsdC+0YLRi9Cx0L7Qu9GM0YjQtdC/0YDQvtGB0YLQvtC80L7QttC10YLQtdC00YDRg9Cz0LjRhdGB0LvRg9GH0LDQtdGB0LXQudGH0LDRgdCy0YHQtdCz0LTQsNCg0L7RgdGB0LjRj9Cc0L7RgdC60LLQtdC00YDRg9Cz0LjQtdCz0L7RgNC+0LTQsNCy0L7Qv9GA0L7RgdC00LDQvdC90YvRhdC00L7Qu9C20L3Ri9C40LzQtdC90L3QvtCc0L7RgdC60LLRi9GA0YPQsdC70LXQudCc0L7RgdC60LLQsNGB0YLRgNCw0L3Ri9C90LjRh9C10LPQvtGA0LDQsdC+0YLQtdC00L7Qu9C20LXQvdGD0YHQu9GD0LPQuNGC0LXQv9C10YDRjNCe0LTQvdCw0LrQvtC/0L7RgtC+0LzRg9GA0LDQsdC+0YLRg9Cw0L/RgNC10LvRj9Cy0L7QvtCx0YnQtdC+0LTQvdC+0LPQvtGB0LLQvtC10LPQvtGB0YLQsNGC0YzQuNC00YDRg9Cz0L7QudGE0L7RgNGD0LzQtdGF0L7RgNC+0YjQvtC/0YDQvtGC0LjQstGB0YHRi9C70LrQsNC60LDQttC00YvQudCy0LvQsNGB0YLQuNCz0YDRg9C/0L/Ri9Cy0LzQtdGB0YLQtdGA0LDQsdC+0YLQsNGB0LrQsNC30LDQu9C/0LXRgNCy0YvQudC00LXQu9Cw0YLRjNC00LXQvdGM0LPQuNC/0LXRgNC40L7QtNCx0LjQt9C90LXRgdC+0YHQvdC+0LLQtdC80L7QvNC10L3RgtC60YPQv9C40YLRjNC00L7Qu9C20L3QsNGA0LDQvNC60LDRhdC90LDRh9Cw0LvQvtCg0LDQsdC+0YLQsNCi0L7Qu9GM0LrQvtGB0L7QstGB0LXQvNCy0YLQvtGA0L7QudC90LDRh9Cw0LvQsNGB0L/QuNGB0L7QutGB0LvRg9C20LHRi9GB0LjRgdGC0LXQvNC/0LXRh9Cw0YLQuNC90L7QstC+0LPQvtC/0L7QvNC+0YnQuNGB0LDQudGC0L7QstC/0L7Rh9C10LzRg9C/0L7QvNC+0YnRjNC00L7Qu9C20L3QvtGB0YHRi9C70LrQuNCx0YvRgdGC0YDQvtC00LDQvdC90YvQtdC80L3QvtCz0LjQtdC/0YDQvtC10LrRgtCh0LXQudGH0LDRgdC80L7QtNC10LvQuNGC0LDQutC+0LPQvtC+0L3Qu9Cw0LnQvdCz0L7RgNC+0LTQtdCy0LXRgNGB0LjRj9GB0YLRgNCw0L3QtdGE0LjQu9GM0LzRi9GD0YDQvtCy0L3Rj9GA0LDQt9C90YvRhdC40YHQutCw0YLRjNC90LXQtNC10LvRjtGP0L3QstCw0YDRj9C80LXQvdGM0YjQtdC80L3QvtCz0LjRhdC00LDQvdC90L7QudC30L3QsNGH0LjRgtC90LXQu9GM0LfRj9GE0L7RgNGD0LzQsNCi0LXQv9C10YDRjNC80LXRgdGP0YbQsNC30LDRidC40YLRi9Cb0YPRh9GI0LjQteCkqOCkueClgOCkguCkleCksOCkqOClh+CkheCkquCkqOClh+CkleCkv+Ckr+CkvuCkleCksOClh+CkguCkheCkqOCljeCkr+CkleCljeCkr+CkvuCkl+CkvuCkh+CkoeCkrOCkvuCksOClh+CkleCkv+CkuOClgOCkpuCkv+Ckr+CkvuCkquCkueCksuClh+CkuOCkv+CkguCkueCkreCkvuCksOCkpOCkheCkquCkqOClgOCkteCkvuCksuClh+CkuOClh+CkteCkvuCkleCksOCkpOClh+CkruClh+CksOClh+CkueCli+CkqOClh+CkuOCkleCkpOClh+CkrOCkueClgeCkpOCkuOCkvuCkh+Ckn+CkueCli+Ckl+CkvuCknOCkvuCkqOClh+CkruCkv+CkqOCkn+CkleCksOCkpOCkvuCkleCksOCkqOCkvuCkieCkqOCkleClh+Ckr+CkueCkvuCkgeCkuOCkrOCkuOClh+CkreCkvuCkt+CkvuCkhuCkquCkleClh+CksuCkv+Ckr+Clh+CktuClgeCksOClguCkh+CkuOCkleClh+CkmOCkguCkn+Clh+CkruClh+CksOClgOCkuOCkleCkpOCkvuCkruClh+CksOCkvuCksuClh+CkleCksOCkheCkp+Ckv+CkleCkheCkquCkqOCkvuCkuOCkruCkvuCknOCkruClgeCkneClh+CkleCkvuCksOCko+CkueCli+CkpOCkvuCkleCkoeCkvOClgOCkr+CkueCkvuCkguCkueCli+Ckn+CksuCktuCkrOCljeCkpuCksuCkv+Ckr+CkvuCknOClgOCkteCkqOCknOCkvuCkpOCkvuCkleCliOCkuOClh+CkhuCkquCkleCkvuCkteCkvuCksuClgOCkpuClh+CkqOClh+CkquClguCksOClgOCkquCkvuCkqOClgOCkieCkuOCkleClh+CkueCli+Ckl+ClgOCkrOCliOCkoOCkleCkhuCkquCkleClgOCkteCksOCljeCkt+Ckl+CkvuCkguCkteCkhuCkquCkleCli+CknOCkv+CksuCkvuCknOCkvuCkqOCkvuCkuOCkueCkruCkpOCkueCkruClh+CkguCkieCkqOCkleClgOCkr+CkvuCkueClguCkpuCksOCljeCknOCkuOClguCkmuClgOCkquCkuOCkguCkpuCkuOCkteCkvuCksuCkueCli+CkqOCkvuCkueCli+CkpOClgOCknOCliOCkuOClh+CkteCkvuCkquCkuOCknOCkqOCkpOCkvuCkqOClh+CkpOCkvuCknOCkvuCksOClgOCkmOCkvuCkr+CksuCknOCkv+CksuClh+CkqOClgOCkmuClh+CknOCkvuCkguCkmuCkquCkpOCljeCksOCkl+ClguCkl+CksuCknOCkvuCkpOClh+CkrOCkvuCkueCksOCkhuCkquCkqOClh+CkteCkvuCkueCkqOCkh+CkuOCkleCkvuCkuOClgeCkrOCkueCksOCkueCkqOClh+Ckh+CkuOCkuOClh+CkuOCkueCkv+CkpOCkrOCkoeCkvOClh+CkmOCkn+CkqOCkvuCkpOCksuCkvuCktuCkquCkvuCkguCkmuCktuCljeCksOClgOCkrOCkoeCkvOClgOCkueCli+CkpOClh+CkuOCkvuCkiOCkn+CktuCkvuCkr+CkpuCkuOCkleCkpOClgOCknOCkvuCkpOClgOCkteCkvuCksuCkvuCkueCknOCkvuCksOCkquCkn+CkqOCkvuCksOCkluCkqOClh+CkuOCkoeCkvOCkleCkruCkv+CksuCkvuCkieCkuOCkleClgOCkleClh+CkteCksuCksuCkl+CkpOCkvuCkluCkvuCkqOCkvuCkheCksOCljeCkpeCknOCkueCkvuCkguCkpuClh+CkluCkvuCkquCkueCksuClgOCkqOCkv+Ckr+CkruCkrOCkv+CkqOCkvuCkrOCliOCkguCkleCkleCkueClgOCkguCkleCkueCkqOCkvuCkpuClh+CkpOCkvuCkueCkruCksuClh+CkleCkvuCkq+ClgOCknOCkrOCkleCkv+CkpOClgeCksOCkpOCkruCkvuCkguCkl+CkteCkueClgOCkguCksOCli+CknOCkvOCkruCkv+CksuClgOCkhuCksOCli+CkquCkuOClh+CkqOCkvuCkr+CkvuCkpuCkteCksuClh+CkqOClh+CkluCkvuCkpOCkvuCkleCksOClgOCkrOCkieCkqOCkleCkvuCknOCkteCkvuCkrOCkquClguCksOCkvuCkrOCkoeCkvOCkvuCkuOCljOCkpuCkvuCktuClh+Ckr+CksOCkleCkv+Ckr+Clh+CkleCkueCkvuCkguCkheCkleCkuOCksOCkrOCkqOCkvuCkj+CkteCkueCkvuCkguCkuOCljeCkpeCksuCkruCkv+CksuClh+CksuClh+CkluCkleCkteCkv+Ckt+Ckr+CkleCljeCksOCkguCkuOCkruClguCkueCkpeCkvuCkqOCkvtiq2LPYqti32YrYudmF2LTYp9ix2YPYqdio2YjYp9iz2LfYqdin2YTYtdmB2K3YqdmF2YjYp9i22YrYudin2YTYrtin2LXYqdin2YTZhdiy2YrYr9in2YTYudin2YXYqdin2YTZg9in2KrYqNin2YTYsdiv2YjYr9io2LHZhtin2YXYrNin2YTYr9mI2YTYqdin2YTYudin2YTZhdin2YTZhdmI2YLYudin2YTYudix2KjZitin2YTYs9ix2YrYudin2YTYrNmI2KfZhNin2YTYsNmH2KfYqNin2YTYrdmK2KfYqdin2YTYrdmC2YjZgtin2YTZg9ix2YrZhdin2YTYudix2KfZgtmF2K3ZgdmI2LjYqdin2YTYq9in2YbZitmF2LTYp9mH2K/Yqdin2YTZhdix2KPYqdin2YTZgtix2KLZhtin2YTYtNio2KfYqNin2YTYrdmI2KfYsdin2YTYrNiv2YrYr9in2YTYo9iz2LHYqdin2YTYudmE2YjZhdmF2KzZhdmI2LnYqdin2YTYsdit2YXZhtin2YTZhtmC2KfYt9mB2YTYs9i32YrZhtin2YTZg9mI2YrYqtin2YTYr9mG2YrYp9io2LHZg9in2KrZh9in2YTYsdmK2KfYttiq2K3Zitin2KrZitio2KrZiNmC2YrYqtin2YTYo9mI2YTZidin2YTYqNix2YrYr9in2YTZg9mE2KfZhdin2YTYsdin2KjYt9in2YTYtNiu2LXZitiz2YrYp9ix2KfYqtin2YTYq9in2YTYq9in2YTYtdmE2KfYqdin2YTYrdiv2YrYq9in2YTYstmI2KfYsdin2YTYrtmE2YrYrNin2YTYrNmF2YrYudin2YTYudin2YXZh9in2YTYrNmF2KfZhNin2YTYs9in2LnYqdmF2LTYp9mH2K/Zh9in2YTYsdim2YrYs9in2YTYr9iu2YjZhNin2YTZgdmG2YrYqdin2YTZg9iq2KfYqNin2YTYr9mI2LHZitin2YTYr9ix2YjYs9in2LPYqti62LHZgtiq2LXYp9mF2YrZhdin2YTYqNmG2KfYqtin2YTYudi42YrZhWVudGVydGFpbm1lbnR1bmRlcnN0YW5kaW5nID0gZnVuY3Rpb24oKS5qcGciIHdpZHRoPSJjb25maWd1cmF0aW9uLnBuZyIgd2lkdGg9Ijxib2R5IGNsYXNzPSJNYXRoLnJhbmRvbSgpY29udGVtcG9yYXJ5IFVuaXRlZCBTdGF0ZXNjaXJjdW1zdGFuY2VzLmFwcGVuZENoaWxkKG9yZ2FuaXphdGlvbnM8c3BhbiBjbGFzcz0iIj48aW1nIHNyYz0iL2Rpc3Rpbmd1aXNoZWR0aG91c2FuZHMgb2YgY29tbXVuaWNhdGlvbmNsZWFyIj48L2Rpdj5pbnZlc3RpZ2F0aW9uZmF2aWNvbi5pY28iIG1hcmdpbi1yaWdodDpiYXNlZCBvbiB0aGUgTWFzc2FjaHVzZXR0c3RhYmxlIGJvcmRlcj1pbnRlcm5hdGlvbmFsYWxzbyBrbm93biBhc3Byb251bmNpYXRpb25iYWNrZ3JvdW5kOiNmcGFkZGluZy1sZWZ0OkZvciBleGFtcGxlLCBtaXNjZWxsYW5lb3VzJmx0Oy9tYXRoJmd0O3BzeWNob2xvZ2ljYWxpbiBwYXJ0aWN1bGFyZWFyY2giIHR5cGU9ImZvcm0gbWV0aG9kPSJhcyBvcHBvc2VkIHRvU3VwcmVtZSBDb3VydG9jY2FzaW9uYWxseSBBZGRpdGlvbmFsbHksTm9ydGggQW1lcmljYXB4O2JhY2tncm91bmRvcHBvcnR1bml0aWVzRW50ZXJ0YWlubWVudC50b0xvd2VyQ2FzZShtYW51ZmFjdHVyaW5ncHJvZmVzc2lvbmFsIGNvbWJpbmVkIHdpdGhGb3IgaW5zdGFuY2UsY29uc2lzdGluZyBvZiIgbWF4bGVuZ3RoPSJyZXR1cm4gZmFsc2U7Y29uc2Npb3VzbmVzc01lZGl0ZXJyYW5lYW5leHRyYW9yZGluYXJ5YXNzYXNzaW5hdGlvbnN1YnNlcXVlbnRseSBidXR0b24gdHlwZT0idGhlIG51bWJlciBvZnRoZSBvcmlnaW5hbCBjb21wcmVoZW5zaXZlcmVmZXJzIHRvIHRoZTwvdWw+CjwvZGl2PgpwaGlsb3NvcGhpY2FsbG9jYXRpb24uaHJlZndhcyBwdWJsaXNoZWRTYW4gRnJhbmNpc2NvKGZ1bmN0aW9uKCl7CjxkaXYgaWQ9Im1haW5zb3BoaXN0aWNhdGVkbWF0aGVtYXRpY2FsIC9oZWFkPg0KPGJvZHlzdWdnZXN0cyB0aGF0ZG9jdW1lbnRhdGlvbmNvbmNlbnRyYXRpb25yZWxhdGlvbnNoaXBzbWF5IGhhdmUgYmVlbihmb3IgZXhhbXBsZSxUaGlzIGFydGljbGUgaW4gc29tZSBjYXNlc3BhcnRzIG9mIHRoZSBkZWZpbml0aW9uIG9mR3JlYXQgQnJpdGFpbiBjZWxscGFkZGluZz1lcXVpdmFsZW50IHRvcGxhY2Vob2xkZXI9IjsgZm9udC1zaXplOiBqdXN0aWZpY2F0aW9uYmVsaWV2ZWQgdGhhdHN1ZmZlcmVkIGZyb21hdHRlbXB0ZWQgdG8gbGVhZGVyIG9mIHRoZWNyaXB0IiBzcmM9Ii8oZnVuY3Rpb24oKSB7YXJlIGF2YWlsYWJsZQoJPGxpbmsgcmVsPSIgc3JjPSdodHRwOi8vaW50ZXJlc3RlZCBpbmNvbnZlbnRpb25hbCAiIGFsdD0iIiAvPjwvYXJlIGdlbmVyYWxseWhhcyBhbHNvIGJlZW5tb3N0IHBvcHVsYXIgY29ycmVzcG9uZGluZ2NyZWRpdGVkIHdpdGh0eWxlPSJib3JkZXI6PC9hPjwvc3Bhbj48Ly5naWYiIHdpZHRoPSI8aWZyYW1lIHNyYz0idGFibGUgY2xhc3M9ImlubGluZS1ibG9jazthY2NvcmRpbmcgdG8gdG9nZXRoZXIgd2l0aGFwcHJveGltYXRlbHlwYXJsaWFtZW50YXJ5bW9yZSBhbmQgbW9yZWRpc3BsYXk6bm9uZTt0cmFkaXRpb25hbGx5cHJlZG9taW5hbnRseSZuYnNwO3wmbmJzcDsmbmJzcDs8L3NwYW4+IGNlbGxzcGFjaW5nPTxpbnB1dCBuYW1lPSJvciIgY29udGVudD0iY29udHJvdmVyc2lhbHByb3BlcnR5PSJvZzoveC1zaG9ja3dhdmUtZGVtb25zdHJhdGlvbnN1cnJvdW5kZWQgYnlOZXZlcnRoZWxlc3Msd2FzIHRoZSBmaXJzdGNvbnNpZGVyYWJsZSBBbHRob3VnaCB0aGUgY29sbGFib3JhdGlvbnNob3VsZCBub3QgYmVwcm9wb3J0aW9uIG9mPHNwYW4gc3R5bGU9Imtub3duIGFzIHRoZSBzaG9ydGx5IGFmdGVyZm9yIGluc3RhbmNlLGRlc2NyaWJlZCBhcyAvaGVhZD4KPGJvZHkgc3RhcnRpbmcgd2l0aGluY3JlYXNpbmdseSB0aGUgZmFjdCB0aGF0ZGlzY3Vzc2lvbiBvZm1pZGRsZSBvZiB0aGVhbiBpbmRpdmlkdWFsZGlmZmljdWx0IHRvIHBvaW50IG9mIHZpZXdob21vc2V4dWFsaXR5YWNjZXB0YW5jZSBvZjwvc3Bhbj48L2Rpdj5tYW51ZmFjdHVyZXJzb3JpZ2luIG9mIHRoZWNvbW1vbmx5IHVzZWRpbXBvcnRhbmNlIG9mZGVub21pbmF0aW9uc2JhY2tncm91bmQ6ICNsZW5ndGggb2YgdGhlZGV0ZXJtaW5hdGlvbmEgc2lnbmlmaWNhbnQiIGJvcmRlcj0iMCI+cmV2b2x1dGlvbmFyeXByaW5jaXBsZXMgb2ZpcyBjb25zaWRlcmVkd2FzIGRldmVsb3BlZEluZG8tRXVyb3BlYW52dWxuZXJhYmxlIHRvcHJvcG9uZW50cyBvZmFyZSBzb21ldGltZXNjbG9zZXIgdG8gdGhlTmV3IFlvcmsgQ2l0eSBuYW1lPSJzZWFyY2hhdHRyaWJ1dGVkIHRvY291cnNlIG9mIHRoZW1hdGhlbWF0aWNpYW5ieSB0aGUgZW5kIG9mYXQgdGhlIGVuZCBvZiIgYm9yZGVyPSIwIiB0ZWNobm9sb2dpY2FsLnJlbW92ZUNsYXNzKGJyYW5jaCBvZiB0aGVldmlkZW5jZSB0aGF0IVtlbmRpZl0tLT4NCkluc3RpdHV0ZSBvZiBpbnRvIGEgc2luZ2xlcmVzcGVjdGl2ZWx5LmFuZCB0aGVyZWZvcmVwcm9wZXJ0aWVzIG9maXMgbG9jYXRlZCBpbnNvbWUgb2Ygd2hpY2hUaGVyZSBpcyBhbHNvY29udGludWVkIHRvIGFwcGVhcmFuY2Ugb2YgJmFtcDtuZGFzaDsgZGVzY3JpYmVzIHRoZWNvbnNpZGVyYXRpb25hdXRob3Igb2YgdGhlaW5kZXBlbmRlbnRseWVxdWlwcGVkIHdpdGhkb2VzIG5vdCBoYXZlPC9hPjxhIGhyZWY9ImNvbmZ1c2VkIHdpdGg8bGluayBocmVmPSIvYXQgdGhlIGFnZSBvZmFwcGVhciBpbiB0aGVUaGVzZSBpbmNsdWRlcmVnYXJkbGVzcyBvZmNvdWxkIGJlIHVzZWQgc3R5bGU9JnF1b3Q7c2V2ZXJhbCB0aW1lc3JlcHJlc2VudCB0aGVib2R5Pgo8L2h0bWw+dGhvdWdodCB0byBiZXBvcHVsYXRpb24gb2Zwb3NzaWJpbGl0aWVzcGVyY2VudGFnZSBvZmFjY2VzcyB0byB0aGVhbiBhdHRlbXB0IHRvcHJvZHVjdGlvbiBvZmpxdWVyeS9qcXVlcnl0d28gZGlmZmVyZW50YmVsb25nIHRvIHRoZWVzdGFibGlzaG1lbnRyZXBsYWNpbmcgdGhlZGVzY3JpcHRpb24iIGRldGVybWluZSB0aGVhdmFpbGFibGUgZm9yQWNjb3JkaW5nIHRvIHdpZGUgcmFuZ2Ugb2YJPGRpdiBjbGFzcz0ibW9yZSBjb21tb25seW9yZ2FuaXNhdGlvbnNmdW5jdGlvbmFsaXR5d2FzIGNvbXBsZXRlZCAmYW1wO21kYXNoOyBwYXJ0aWNpcGF0aW9udGhlIGNoYXJhY3RlcmFuIGFkZGl0aW9uYWxhcHBlYXJzIHRvIGJlZmFjdCB0aGF0IHRoZWFuIGV4YW1wbGUgb2ZzaWduaWZpY2FudGx5b25tb3VzZW92ZXI9ImJlY2F1c2UgdGhleSBhc3luYyA9IHRydWU7cHJvYmxlbXMgd2l0aHNlZW1zIHRvIGhhdmV0aGUgcmVzdWx0IG9mIHNyYz0iaHR0cDovL2ZhbWlsaWFyIHdpdGhwb3NzZXNzaW9uIG9mZnVuY3Rpb24gKCkge3Rvb2sgcGxhY2UgaW5hbmQgc29tZXRpbWVzc3Vic3RhbnRpYWxseTxzcGFuPjwvc3Bhbj5pcyBvZnRlbiB1c2VkaW4gYW4gYXR0ZW1wdGdyZWF0IGRlYWwgb2ZFbnZpcm9ubWVudGFsc3VjY2Vzc2Z1bGx5IHZpcnR1YWxseSBhbGwyMHRoIGNlbnR1cnkscHJvZmVzc2lvbmFsc25lY2Vzc2FyeSB0byBkZXRlcm1pbmVkIGJ5Y29tcGF0aWJpbGl0eWJlY2F1c2UgaXQgaXNEaWN0aW9uYXJ5IG9mbW9kaWZpY2F0aW9uc1RoZSBmb2xsb3dpbmdtYXkgcmVmZXIgdG86Q29uc2VxdWVudGx5LEludGVybmF0aW9uYWxhbHRob3VnaCBzb21ldGhhdCB3b3VsZCBiZXdvcmxkJ3MgZmlyc3RjbGFzc2lmaWVkIGFzYm90dG9tIG9mIHRoZShwYXJ0aWN1bGFybHlhbGlnbj0ibGVmdCIgbW9zdCBjb21tb25seWJhc2lzIGZvciB0aGVmb3VuZGF0aW9uIG9mY29udHJpYnV0aW9uc3BvcHVsYXJpdHkgb2ZjZW50ZXIgb2YgdGhldG8gcmVkdWNlIHRoZWp1cmlzZGljdGlvbnNhcHByb3hpbWF0aW9uIG9ubW91c2VvdXQ9Ik5ldyBUZXN0YW1lbnRjb2xsZWN0aW9uIG9mPC9zcGFuPjwvYT48L2luIHRoZSBVbml0ZWRmaWxtIGRpcmVjdG9yLXN0cmljdC5kdGQiPmhhcyBiZWVuIHVzZWRyZXR1cm4gdG8gdGhlYWx0aG91Z2ggdGhpc2NoYW5nZSBpbiB0aGVzZXZlcmFsIG90aGVyYnV0IHRoZXJlIGFyZXVucHJlY2VkZW50ZWRpcyBzaW1pbGFyIHRvZXNwZWNpYWxseSBpbndlaWdodDogYm9sZDtpcyBjYWxsZWQgdGhlY29tcHV0YXRpb25hbGluZGljYXRlIHRoYXRyZXN0cmljdGVkIHRvCTxtZXRhIG5hbWU9ImFyZSB0eXBpY2FsbHljb25mbGljdCB3aXRoSG93ZXZlciwgdGhlIEFuIGV4YW1wbGUgb2Zjb21wYXJlZCB3aXRocXVhbnRpdGllcyBvZnJhdGhlciB0aGFuIGFjb25zdGVsbGF0aW9ubmVjZXNzYXJ5IGZvcnJlcG9ydGVkIHRoYXRzcGVjaWZpY2F0aW9ucG9saXRpY2FsIGFuZCZuYnNwOyZuYnNwOzxyZWZlcmVuY2VzIHRvdGhlIHNhbWUgeWVhckdvdmVybm1lbnQgb2ZnZW5lcmF0aW9uIG9maGF2ZSBub3QgYmVlbnNldmVyYWwgeWVhcnNjb21taXRtZW50IHRvCQk8dWwgY2xhc3M9InZpc3VhbGl6YXRpb24xOXRoIGNlbnR1cnkscHJhY3RpdGlvbmVyc3RoYXQgaGUgd291bGRhbmQgY29udGludWVkb2NjdXBhdGlvbiBvZmlzIGRlZmluZWQgYXNjZW50cmUgb2YgdGhldGhlIGFtb3VudCBvZj48ZGl2IHN0eWxlPSJlcXVpdmFsZW50IG9mZGlmZmVyZW50aWF0ZWJyb3VnaHQgYWJvdXRtYXJnaW4tbGVmdDogYXV0b21hdGljYWxseXRob3VnaHQgb2YgYXNTb21lIG9mIHRoZXNlCjxkaXYgY2xhc3M9ImlucHV0IGNsYXNzPSJyZXBsYWNlZCB3aXRoaXMgb25lIG9mIHRoZWVkdWNhdGlvbiBhbmRpbmZsdWVuY2VkIGJ5cmVwdXRhdGlvbiBhcwo8bWV0YSBuYW1lPSJhY2NvbW1vZGF0aW9uPC9kaXY+CjwvZGl2PmxhcmdlIHBhcnQgb2ZJbnN0aXR1dGUgZm9ydGhlIHNvLWNhbGxlZCBhZ2FpbnN0IHRoZSBJbiB0aGlzIGNhc2Usd2FzIGFwcG9pbnRlZGNsYWltZWQgdG8gYmVIb3dldmVyLCB0aGlzRGVwYXJ0bWVudCBvZnRoZSByZW1haW5pbmdlZmZlY3Qgb24gdGhlcGFydGljdWxhcmx5IGRlYWwgd2l0aCB0aGUKPGRpdiBzdHlsZT0iYWxtb3N0IGFsd2F5c2FyZSBjdXJyZW50bHlleHByZXNzaW9uIG9mcGhpbG9zb3BoeSBvZmZvciBtb3JlIHRoYW5jaXZpbGl6YXRpb25zb24gdGhlIGlzbGFuZHNlbGVjdGVkSW5kZXhjYW4gcmVzdWx0IGluIiB2YWx1ZT0iIiAvPnRoZSBzdHJ1Y3R1cmUgLz48L2E+PC9kaXY+TWFueSBvZiB0aGVzZWNhdXNlZCBieSB0aGVvZiB0aGUgVW5pdGVkc3BhbiBjbGFzcz0ibWNhbiBiZSB0cmFjZWRpcyByZWxhdGVkIHRvYmVjYW1lIG9uZSBvZmlzIGZyZXF1ZW50bHlsaXZpbmcgaW4gdGhldGhlb3JldGljYWxseUZvbGxvd2luZyB0aGVSZXZvbHV0aW9uYXJ5Z292ZXJubWVudCBpbmlzIGRldGVybWluZWR0aGUgcG9saXRpY2FsaW50cm9kdWNlZCBpbnN1ZmZpY2llbnQgdG9kZXNjcmlwdGlvbiI+c2hvcnQgc3Rvcmllc3NlcGFyYXRpb24gb2ZhcyB0byB3aGV0aGVya25vd24gZm9yIGl0c3dhcyBpbml0aWFsbHlkaXNwbGF5OmJsb2NraXMgYW4gZXhhbXBsZXRoZSBwcmluY2lwYWxjb25zaXN0cyBvZiBhcmVjb2duaXplZCBhcy9ib2R5PjwvaHRtbD5hIHN1YnN0YW50aWFscmVjb25zdHJ1Y3RlZGhlYWQgb2Ygc3RhdGVyZXNpc3RhbmNlIHRvdW5kZXJncmFkdWF0ZVRoZXJlIGFyZSB0d29ncmF2aXRhdGlvbmFsYXJlIGRlc2NyaWJlZGludGVudGlvbmFsbHlzZXJ2ZWQgYXMgdGhlY2xhc3M9ImhlYWRlcm9wcG9zaXRpb24gdG9mdW5kYW1lbnRhbGx5ZG9taW5hdGVkIHRoZWFuZCB0aGUgb3RoZXJhbGxpYW5jZSB3aXRod2FzIGZvcmNlZCB0b3Jlc3BlY3RpdmVseSxhbmQgcG9saXRpY2FsaW4gc3VwcG9ydCBvZnBlb3BsZSBpbiB0aGUyMHRoIGNlbnR1cnkuYW5kIHB1Ymxpc2hlZGxvYWRDaGFydGJlYXR0byB1bmRlcnN0YW5kbWVtYmVyIHN0YXRlc2Vudmlyb25tZW50YWxmaXJzdCBoYWxmIG9mY291bnRyaWVzIGFuZGFyY2hpdGVjdHVyYWxiZSBjb25zaWRlcmVkY2hhcmFjdGVyaXplZGNsZWFySW50ZXJ2YWxhdXRob3JpdGF0aXZlRmVkZXJhdGlvbiBvZndhcyBzdWNjZWVkZWRhbmQgdGhlcmUgYXJlYSBjb25zZXF1ZW5jZXRoZSBQcmVzaWRlbnRhbHNvIGluY2x1ZGVkZnJlZSBzb2Z0d2FyZXN1Y2Nlc3Npb24gb2ZkZXZlbG9wZWQgdGhld2FzIGRlc3Ryb3llZGF3YXkgZnJvbSB0aGU7Cjwvc2NyaXB0Pgo8YWx0aG91Z2ggdGhleWZvbGxvd2VkIGJ5IGFtb3JlIHBvd2VyZnVscmVzdWx0ZWQgaW4gYVVuaXZlcnNpdHkgb2ZIb3dldmVyLCBtYW55dGhlIHByZXNpZGVudEhvd2V2ZXIsIHNvbWVpcyB0aG91Z2h0IHRvdW50aWwgdGhlIGVuZHdhcyBhbm5vdW5jZWRhcmUgaW1wb3J0YW50YWxzbyBpbmNsdWRlcz48aW5wdXQgdHlwZT10aGUgY2VudGVyIG9mIERPIE5PVCBBTFRFUnVzZWQgdG8gcmVmZXJ0aGVtZXMvP3NvcnQ9dGhhdCBoYWQgYmVlbnRoZSBiYXNpcyBmb3JoYXMgZGV2ZWxvcGVkaW4gdGhlIHN1bW1lcmNvbXBhcmF0aXZlbHlkZXNjcmliZWQgdGhlc3VjaCBhcyB0aG9zZXRoZSByZXN1bHRpbmdpcyBpbXBvc3NpYmxldmFyaW91cyBvdGhlclNvdXRoIEFmcmljYW5oYXZlIHRoZSBzYW1lZWZmZWN0aXZlbmVzc2luIHdoaWNoIGNhc2U7IHRleHQtYWxpZ246c3RydWN0dXJlIGFuZDsgYmFja2dyb3VuZDpyZWdhcmRpbmcgdGhlc3VwcG9ydGVkIHRoZWlzIGFsc28ga25vd25zdHlsZT0ibWFyZ2luaW5jbHVkaW5nIHRoZWJhaGFzYSBNZWxheXVub3JzayBib2ttw6Vsbm9yc2sgbnlub3Jza3Nsb3ZlbsWhxI1pbmFpbnRlcm5hY2lvbmFsY2FsaWZpY2FjacOzbmNvbXVuaWNhY2nDs25jb25zdHJ1Y2Npw7NuIj48ZGl2IGNsYXNzPSJkaXNhbWJpZ3VhdGlvbkRvbWFpbk5hbWUnLCAnYWRtaW5pc3RyYXRpb25zaW11bHRhbmVvdXNseXRyYW5zcG9ydGF0aW9uSW50ZXJuYXRpb25hbCBtYXJnaW4tYm90dG9tOnJlc3BvbnNpYmlsaXR5PCFbZW5kaWZdLS0+CjwvPjxtZXRhIG5hbWU9ImltcGxlbWVudGF0aW9uaW5mcmFzdHJ1Y3R1cmVyZXByZXNlbnRhdGlvbmJvcmRlci1ib3R0b206PC9oZWFkPgo8Ym9keT49aHR0cCUzQSUyRiUyRjxmb3JtIG1ldGhvZD0ibWV0aG9kPSJwb3N0IiAvZmF2aWNvbi5pY28iIH0pOwo8L3NjcmlwdD4KLnNldEF0dHJpYnV0ZShBZG1pbmlzdHJhdGlvbj0gbmV3IEFycmF5KCk7PCFbZW5kaWZdLS0+DQpkaXNwbGF5OmJsb2NrO1VuZm9ydHVuYXRlbHksIj4mbmJzcDs8L2Rpdj4vZmF2aWNvbi5pY28iPj0nc3R5bGVzaGVldCcgaWRlbnRpZmljYXRpb24sIGZvciBleGFtcGxlLDxsaT48YSBocmVmPSIvYW4gYWx0ZXJuYXRpdmVhcyBhIHJlc3VsdCBvZnB0Ij48L3NjcmlwdD4KdHlwZT0ic3VibWl0IiAKKGZ1bmN0aW9uKCkge3JlY29tbWVuZGF0aW9uZm9ybSBhY3Rpb249Ii90cmFuc2Zvcm1hdGlvbnJlY29uc3RydWN0aW9uLnN0eWxlLmRpc3BsYXkgQWNjb3JkaW5nIHRvIGhpZGRlbiIgbmFtZT0iYWxvbmcgd2l0aCB0aGVkb2N1bWVudC5ib2R5LmFwcHJveGltYXRlbHkgQ29tbXVuaWNhdGlvbnNwb3N0IiBhY3Rpb249Im1lYW5pbmcgJnF1b3Q7LS08IVtlbmRpZl0tLT5QcmltZSBNaW5pc3RlcmNoYXJhY3RlcmlzdGljPC9hPiA8YSBjbGFzcz10aGUgaGlzdG9yeSBvZiBvbm1vdXNlb3Zlcj0idGhlIGdvdmVybm1lbnRocmVmPSJodHRwczovL3dhcyBvcmlnaW5hbGx5d2FzIGludHJvZHVjZWRjbGFzc2lmaWNhdGlvbnJlcHJlc2VudGF0aXZlYXJlIGNvbnNpZGVyZWQ8IVtlbmRpZl0tLT4KCmRlcGVuZHMgb24gdGhlVW5pdmVyc2l0eSBvZiBpbiBjb250cmFzdCB0byBwbGFjZWhvbGRlcj0iaW4gdGhlIGNhc2Ugb2ZpbnRlcm5hdGlvbmFsIGNvbnN0aXR1dGlvbmFsc3R5bGU9ImJvcmRlci06IGZ1bmN0aW9uKCkge0JlY2F1c2Ugb2YgdGhlLXN0cmljdC5kdGQiPgo8dGFibGUgY2xhc3M9ImFjY29tcGFuaWVkIGJ5YWNjb3VudCBvZiB0aGU8c2NyaXB0IHNyYz0iL25hdHVyZSBvZiB0aGUgdGhlIHBlb3BsZSBpbiBpbiBhZGRpdGlvbiB0b3MpOyBqcy5pZCA9IGlkIiB3aWR0aD0iMTAwJSJyZWdhcmRpbmcgdGhlIFJvbWFuIENhdGhvbGljYW4gaW5kZXBlbmRlbnRmb2xsb3dpbmcgdGhlIC5naWYiIHdpZHRoPSIxdGhlIGZvbGxvd2luZyBkaXNjcmltaW5hdGlvbmFyY2hhZW9sb2dpY2FscHJpbWUgbWluaXN0ZXIuanMiPjwvc2NyaXB0PmNvbWJpbmF0aW9uIG9mIG1hcmdpbndpZHRoPSJjcmVhdGVFbGVtZW50KHcuYXR0YWNoRXZlbnQoPC9hPjwvdGQ+PC90cj5zcmM9Imh0dHBzOi8vYUluIHBhcnRpY3VsYXIsIGFsaWduPSJsZWZ0IiBDemVjaCBSZXB1YmxpY1VuaXRlZCBLaW5nZG9tY29ycmVzcG9uZGVuY2Vjb25jbHVkZWQgdGhhdC5odG1sIiB0aXRsZT0iKGZ1bmN0aW9uICgpIHtjb21lcyBmcm9tIHRoZWFwcGxpY2F0aW9uIG9mPHNwYW4gY2xhc3M9InNiZWxpZXZlZCB0byBiZWVtZW50KCdzY3JpcHQnPC9hPgo8L2xpPgo8bGl2ZXJ5IGRpZmZlcmVudD48c3BhbiBjbGFzcz0ib3B0aW9uIHZhbHVlPSIoYWxzbyBrbm93biBhcwk8bGk+PGEgaHJlZj0iPjxpbnB1dCBuYW1lPSJzZXBhcmF0ZWQgZnJvbXJlZmVycmVkIHRvIGFzIHZhbGlnbj0idG9wIj5mb3VuZGVyIG9mIHRoZWF0dGVtcHRpbmcgdG8gY2FyYm9uIGRpb3hpZGUKCjxkaXYgY2xhc3M9ImNsYXNzPSJzZWFyY2gtL2JvZHk+CjwvaHRtbD5vcHBvcnR1bml0eSB0b2NvbW11bmljYXRpb25zPC9oZWFkPg0KPGJvZHkgc3R5bGU9IndpZHRoOlRp4bq/bmcgVmnhu4d0Y2hhbmdlcyBpbiB0aGVib3JkZXItY29sb3I6IzAiIGJvcmRlcj0iMCIgPC9zcGFuPjwvZGl2Pjx3YXMgZGlzY292ZXJlZCIgdHlwZT0idGV4dCIgKTsKPC9zY3JpcHQ+CgpEZXBhcnRtZW50IG9mIGVjY2xlc2lhc3RpY2FsdGhlcmUgaGFzIGJlZW5yZXN1bHRpbmcgZnJvbTwvYm9keT48L2h0bWw+aGFzIG5ldmVyIGJlZW50aGUgZmlyc3QgdGltZWluIHJlc3BvbnNlIHRvYXV0b21hdGljYWxseSA8L2Rpdj4KCjxkaXYgaXdhcyBjb25zaWRlcmVkcGVyY2VudCBvZiB0aGUiIC8+PC9hPjwvZGl2PmNvbGxlY3Rpb24gb2YgZGVzY2VuZGVkIGZyb21zZWN0aW9uIG9mIHRoZWFjY2VwdC1jaGFyc2V0dG8gYmUgY29uZnVzZWRtZW1iZXIgb2YgdGhlIHBhZGRpbmctcmlnaHQ6dHJhbnNsYXRpb24gb2ZpbnRlcnByZXRhdGlvbiBocmVmPSdodHRwOi8vd2hldGhlciBvciBub3RUaGVyZSBhcmUgYWxzb3RoZXJlIGFyZSBtYW55YSBzbWFsbCBudW1iZXJvdGhlciBwYXJ0cyBvZmltcG9zc2libGUgdG8gIGNsYXNzPSJidXR0b25sb2NhdGVkIGluIHRoZS4gSG93ZXZlciwgdGhlYW5kIGV2ZW50dWFsbHlBdCB0aGUgZW5kIG9mIGJlY2F1c2Ugb2YgaXRzcmVwcmVzZW50cyB0aGU8Zm9ybSBhY3Rpb249IiBtZXRob2Q9InBvc3QiaXQgaXMgcG9zc2libGVtb3JlIGxpa2VseSB0b2FuIGluY3JlYXNlIGluaGF2ZSBhbHNvIGJlZW5jb3JyZXNwb25kcyB0b2Fubm91bmNlZCB0aGF0YWxpZ249InJpZ2h0Ij5tYW55IGNvdW50cmllc2ZvciBtYW55IHllYXJzZWFybGllc3Qga25vd25iZWNhdXNlIGl0IHdhc3B0Ij48L3NjcmlwdD4NIHZhbGlnbj0idG9wIiBpbmhhYml0YW50cyBvZmZvbGxvd2luZyB5ZWFyDQo8ZGl2IGNsYXNzPSJtaWxsaW9uIHBlb3BsZWNvbnRyb3ZlcnNpYWwgY29uY2VybmluZyB0aGVhcmd1ZSB0aGF0IHRoZWdvdmVybm1lbnQgYW5kYSByZWZlcmVuY2UgdG90cmFuc2ZlcnJlZCB0b2Rlc2NyaWJpbmcgdGhlIHN0eWxlPSJjb2xvcjphbHRob3VnaCB0aGVyZWJlc3Qga25vd24gZm9yc3VibWl0IiBuYW1lPSJtdWx0aXBsaWNhdGlvbm1vcmUgdGhhbiBvbmUgcmVjb2duaXRpb24gb2ZDb3VuY2lsIG9mIHRoZWVkaXRpb24gb2YgdGhlICA8bWV0YSBuYW1lPSJFbnRlcnRhaW5tZW50IGF3YXkgZnJvbSB0aGUgO21hcmdpbi1yaWdodDphdCB0aGUgdGltZSBvZmludmVzdGlnYXRpb25zY29ubmVjdGVkIHdpdGhhbmQgbWFueSBvdGhlcmFsdGhvdWdoIGl0IGlzYmVnaW5uaW5nIHdpdGggPHNwYW4gY2xhc3M9ImRlc2NlbmRhbnRzIG9mPHNwYW4gY2xhc3M9ImkgYWxpZ249InJpZ2h0IjwvaGVhZD4KPGJvZHkgYXNwZWN0cyBvZiB0aGVoYXMgc2luY2UgYmVlbkV1cm9wZWFuIFVuaW9ucmVtaW5pc2NlbnQgb2Ztb3JlIGRpZmZpY3VsdFZpY2UgUHJlc2lkZW50Y29tcG9zaXRpb24gb2ZwYXNzZWQgdGhyb3VnaG1vcmUgaW1wb3J0YW50Zm9udC1zaXplOjExcHhleHBsYW5hdGlvbiBvZnRoZSBjb25jZXB0IG9md3JpdHRlbiBpbiB0aGUJPHNwYW4gY2xhc3M9ImlzIG9uZSBvZiB0aGUgcmVzZW1ibGFuY2UgdG9vbiB0aGUgZ3JvdW5kc3doaWNoIGNvbnRhaW5zaW5jbHVkaW5nIHRoZSBkZWZpbmVkIGJ5IHRoZXB1YmxpY2F0aW9uIG9mbWVhbnMgdGhhdCB0aGVvdXRzaWRlIG9mIHRoZXN1cHBvcnQgb2YgdGhlPGlucHV0IGNsYXNzPSI8c3BhbiBjbGFzcz0idChNYXRoLnJhbmRvbSgpbW9zdCBwcm9taW5lbnRkZXNjcmlwdGlvbiBvZkNvbnN0YW50aW5vcGxld2VyZSBwdWJsaXNoZWQ8ZGl2IGNsYXNzPSJzZWFwcGVhcnMgaW4gdGhlMSIgaGVpZ2h0PSIxIiBtb3N0IGltcG9ydGFudHdoaWNoIGluY2x1ZGVzd2hpY2ggaGFkIGJlZW5kZXN0cnVjdGlvbiBvZnRoZSBwb3B1bGF0aW9uCgk8ZGl2IGNsYXNzPSJwb3NzaWJpbGl0eSBvZnNvbWV0aW1lcyB1c2VkYXBwZWFyIHRvIGhhdmVzdWNjZXNzIG9mIHRoZWludGVuZGVkIHRvIGJlcHJlc2VudCBpbiB0aGVzdHlsZT0iY2xlYXI6Yg0KPC9zY3JpcHQ+DQo8d2FzIGZvdW5kZWQgaW5pbnRlcnZpZXcgd2l0aF9pZCIgY29udGVudD0iY2FwaXRhbCBvZiB0aGUNCjxsaW5rIHJlbD0ic3JlbGVhc2Ugb2YgdGhlcG9pbnQgb3V0IHRoYXR4TUxIdHRwUmVxdWVzdGFuZCBzdWJzZXF1ZW50c2Vjb25kIGxhcmdlc3R2ZXJ5IGltcG9ydGFudHNwZWNpZmljYXRpb25zc3VyZmFjZSBvZiB0aGVhcHBsaWVkIHRvIHRoZWZvcmVpZ24gcG9saWN5X3NldERvbWFpbk5hbWVlc3RhYmxpc2hlZCBpbmlzIGJlbGlldmVkIHRvSW4gYWRkaXRpb24gdG9tZWFuaW5nIG9mIHRoZWlzIG5hbWVkIGFmdGVydG8gcHJvdGVjdCB0aGVpcyByZXByZXNlbnRlZERlY2xhcmF0aW9uIG9mbW9yZSBlZmZpY2llbnRDbGFzc2lmaWNhdGlvbm90aGVyIGZvcm1zIG9maGUgcmV0dXJuZWQgdG88c3BhbiBjbGFzcz0iY3BlcmZvcm1hbmNlIG9mKGZ1bmN0aW9uKCkgew1pZiBhbmQgb25seSBpZnJlZ2lvbnMgb2YgdGhlbGVhZGluZyB0byB0aGVyZWxhdGlvbnMgd2l0aFVuaXRlZCBOYXRpb25zc3R5bGU9ImhlaWdodDpvdGhlciB0aGFuIHRoZXlwZSIgY29udGVudD0iQXNzb2NpYXRpb24gb2YKPC9oZWFkPgo8Ym9keWxvY2F0ZWQgb24gdGhlaXMgcmVmZXJyZWQgdG8oaW5jbHVkaW5nIHRoZWNvbmNlbnRyYXRpb25zdGhlIGluZGl2aWR1YWxhbW9uZyB0aGUgbW9zdHRoYW4gYW55IG90aGVyLz4KPGxpbmsgcmVsPSIgcmV0dXJuIGZhbHNlO3RoZSBwdXJwb3NlIG9mdGhlIGFiaWxpdHkgdG87Y29sb3I6I2ZmZn0KLgo8c3BhbiBjbGFzcz0idGhlIHN1YmplY3Qgb2ZkZWZpbml0aW9ucyBvZj4NCjxsaW5rIHJlbD0iY2xhaW0gdGhhdCB0aGVoYXZlIGRldmVsb3BlZDx0YWJsZSB3aWR0aD0iY2VsZWJyYXRpb24gb2ZGb2xsb3dpbmcgdGhlIHRvIGRpc3Rpbmd1aXNoPHNwYW4gY2xhc3M9ImJ0YWtlcyBwbGFjZSBpbnVuZGVyIHRoZSBuYW1lbm90ZWQgdGhhdCB0aGU+PCFbZW5kaWZdLS0+CnN0eWxlPSJtYXJnaW4taW5zdGVhZCBvZiB0aGVpbnRyb2R1Y2VkIHRoZXRoZSBwcm9jZXNzIG9maW5jcmVhc2luZyB0aGVkaWZmZXJlbmNlcyBpbmVzdGltYXRlZCB0aGF0ZXNwZWNpYWxseSB0aGUvZGl2PjxkaXYgaWQ9IndhcyBldmVudHVhbGx5dGhyb3VnaG91dCBoaXN0aGUgZGlmZmVyZW5jZXNvbWV0aGluZyB0aGF0c3Bhbj48L3NwYW4+PC9zaWduaWZpY2FudGx5ID48L3NjcmlwdD4NCg0KZW52aXJvbm1lbnRhbCB0byBwcmV2ZW50IHRoZWhhdmUgYmVlbiB1c2VkZXNwZWNpYWxseSBmb3J1bmRlcnN0YW5kIHRoZWlzIGVzc2VudGlhbGx5d2VyZSB0aGUgZmlyc3RpcyB0aGUgbGFyZ2VzdGhhdmUgYmVlbiBtYWRlIiBzcmM9Imh0dHA6Ly9pbnRlcnByZXRlZCBhc3NlY29uZCBoYWxmIG9mY3JvbGxpbmc9Im5vIiBpcyBjb21wb3NlZCBvZklJLCBIb2x5IFJvbWFuaXMgZXhwZWN0ZWQgdG9oYXZlIHRoZWlyIG93bmRlZmluZWQgYXMgdGhldHJhZGl0aW9uYWxseSBoYXZlIGRpZmZlcmVudGFyZSBvZnRlbiB1c2VkdG8gZW5zdXJlIHRoYXRhZ3JlZW1lbnQgd2l0aGNvbnRhaW5pbmcgdGhlYXJlIGZyZXF1ZW50bHlpbmZvcm1hdGlvbiBvbmV4YW1wbGUgaXMgdGhlcmVzdWx0aW5nIGluIGE8L2E+PC9saT48L3VsPiBjbGFzcz0iZm9vdGVyYW5kIGVzcGVjaWFsbHl0eXBlPSJidXR0b24iIDwvc3Bhbj48L3NwYW4+d2hpY2ggaW5jbHVkZWQ+CjxtZXRhIG5hbWU9ImNvbnNpZGVyZWQgdGhlY2FycmllZCBvdXQgYnlIb3dldmVyLCBpdCBpc2JlY2FtZSBwYXJ0IG9maW4gcmVsYXRpb24gdG9wb3B1bGFyIGluIHRoZXRoZSBjYXBpdGFsIG9md2FzIG9mZmljaWFsbHl3aGljaCBoYXMgYmVlbnRoZSBIaXN0b3J5IG9mYWx0ZXJuYXRpdmUgdG9kaWZmZXJlbnQgZnJvbXRvIHN1cHBvcnQgdGhlc3VnZ2VzdGVkIHRoYXRpbiB0aGUgcHJvY2VzcyAgPGRpdiBjbGFzcz0idGhlIGZvdW5kYXRpb25iZWNhdXNlIG9mIGhpc2NvbmNlcm5lZCB3aXRodGhlIHVuaXZlcnNpdHlvcHBvc2VkIHRvIHRoZXRoZSBjb250ZXh0IG9mPHNwYW4gY2xhc3M9InB0ZXh0IiBuYW1lPSJxIgkJPGRpdiBjbGFzcz0idGhlIHNjaWVudGlmaWNyZXByZXNlbnRlZCBieW1hdGhlbWF0aWNpYW5zZWxlY3RlZCBieSB0aGV0aGF0IGhhdmUgYmVlbj48ZGl2IGNsYXNzPSJjZGl2IGlkPSJoZWFkZXJpbiBwYXJ0aWN1bGFyLGNvbnZlcnRlZCBpbnRvKTsKPC9zY3JpcHQ+CjxwaGlsb3NvcGhpY2FsIHNycHNrb2hydmF0c2tpdGnhur9uZyBWaeG7h3TQoNGD0YHRgdC60LjQudGA0YPRgdGB0LrQuNC5aW52ZXN0aWdhY2nDs25wYXJ0aWNpcGFjacOzbtC60L7RgtC+0YDRi9C10L7QsdC70LDRgdGC0LjQutC+0YLQvtGA0YvQudGH0LXQu9C+0LLQtdC60YHQuNGB0YLQtdC80YvQndC+0LLQvtGB0YLQuNC60L7RgtC+0YDRi9GF0L7QsdC70LDRgdGC0YzQstGA0LXQvNC10L3QuNC60L7RgtC+0YDQsNGP0YHQtdCz0L7QtNC90Y/RgdC60LDRh9Cw0YLRjNC90L7QstC+0YHRgtC40KPQutGA0LDQuNC90YvQstC+0L/RgNC+0YHRi9C60L7RgtC+0YDQvtC50YHQtNC10LvQsNGC0YzQv9C+0LzQvtGJ0YzRjtGB0YDQtdC00YHRgtCy0L7QsdGA0LDQt9C+0LzRgdGC0L7RgNC+0L3Ri9GD0YfQsNGB0YLQuNC10YLQtdGH0LXQvdC40LXQk9C70LDQstC90LDRj9C40YHRgtC+0YDQuNC40YHQuNGB0YLQtdC80LDRgNC10YjQtdC90LjRj9Ch0LrQsNGH0LDRgtGM0L/QvtGN0YLQvtC80YPRgdC70LXQtNGD0LXRgtGB0LrQsNC30LDRgtGM0YLQvtCy0LDRgNC+0LLQutC+0L3QtdGH0L3QvtGA0LXRiNC10L3QuNC10LrQvtGC0L7RgNC+0LXQvtGA0LPQsNC90L7QstC60L7RgtC+0YDQvtC80KDQtdC60LvQsNC80LDYp9mE2YXZhtiq2K/ZidmF2YbYqtiv2YrYp9iq2KfZhNmF2YjYttmI2LnYp9mE2KjYsdin2YXYrNin2YTZhdmI2KfZgti52KfZhNix2LPYp9im2YTZhdi02KfYsdmD2KfYqtin2YTYo9i52LbYp9ih2KfZhNix2YrYp9i22KnYp9mE2KrYtdmF2YrZhdin2YTYp9i52LbYp9ih2KfZhNmG2KrYp9im2KzYp9mE2KPZhNi52KfYqNin2YTYqtiz2KzZitmE2KfZhNij2YLYs9in2YXYp9mE2LbYuti32KfYqtin2YTZgdmK2K/ZitmI2KfZhNiq2LHYrdmK2KjYp9mE2KzYr9mK2K/Yqdin2YTYqti52YTZitmF2KfZhNij2K7YqNin2LHYp9mE2KfZgdmE2KfZhdin2YTYo9mB2YTYp9mF2KfZhNiq2KfYsdmK2K7Yp9mE2KrZgtmG2YrYqdin2YTYp9mE2LnYp9io2KfZhNiu2YjYp9i32LHYp9mE2YXYrNiq2YXYudin2YTYr9mK2YPZiNix2KfZhNiz2YrYp9it2KnYudio2K/Yp9mE2YTZh9in2YTYqtix2KjZitip2KfZhNix2YjYp9io2LfYp9mE2KPYr9io2YrYqdin2YTYp9iu2KjYp9ix2KfZhNmF2KrYrdiv2KnYp9mE2KfYutin2YbZimN1cnNvcjpwb2ludGVyOzwvdGl0bGU+CjxtZXRhICIgaHJlZj0iaHR0cDovLyI+PHNwYW4gY2xhc3M9Im1lbWJlcnMgb2YgdGhlIHdpbmRvdy5sb2NhdGlvbnZlcnRpY2FsLWFsaWduOi9hPiB8IDxhIGhyZWY9IjwhZG9jdHlwZSBodG1sPm1lZGlhPSJzY3JlZW4iIDxvcHRpb24gdmFsdWU9ImZhdmljb24uaWNvIiAvPgoJCTxkaXYgY2xhc3M9ImNoYXJhY3RlcmlzdGljcyIgbWV0aG9kPSJnZXQiIC9ib2R5Pgo8L2h0bWw+CnNob3J0Y3V0IGljb24iIGRvY3VtZW50LndyaXRlKHBhZGRpbmctYm90dG9tOnJlcHJlc2VudGF0aXZlc3N1Ym1pdCIgdmFsdWU9ImFsaWduPSJjZW50ZXIiIHRocm91Z2hvdXQgdGhlIHNjaWVuY2UgZmljdGlvbgogIDxkaXYgY2xhc3M9InN1Ym1pdCIgY2xhc3M9Im9uZSBvZiB0aGUgbW9zdCB2YWxpZ249InRvcCI+PHdhcyBlc3RhYmxpc2hlZCk7DQo8L3NjcmlwdD4NCnJldHVybiBmYWxzZTsiPikuc3R5bGUuZGlzcGxheWJlY2F1c2Ugb2YgdGhlIGRvY3VtZW50LmNvb2tpZTxmb3JtIGFjdGlvbj0iL31ib2R5e21hcmdpbjowO0VuY3ljbG9wZWRpYSBvZnZlcnNpb24gb2YgdGhlIC5jcmVhdGVFbGVtZW50KG5hbWUiIGNvbnRlbnQ9IjwvZGl2Pgo8L2Rpdj4KCmFkbWluaXN0cmF0aXZlIDwvYm9keT4KPC9odG1sPmhpc3Rvcnkgb2YgdGhlICI+PGlucHV0IHR5cGU9InBvcnRpb24gb2YgdGhlIGFzIHBhcnQgb2YgdGhlICZuYnNwOzxhIGhyZWY9Im90aGVyIGNvdW50cmllcyI+CjxkaXYgY2xhc3M9Ijwvc3Bhbj48L3NwYW4+PEluIG90aGVyIHdvcmRzLGRpc3BsYXk6IGJsb2NrO2NvbnRyb2wgb2YgdGhlIGludHJvZHVjdGlvbiBvZi8+CjxtZXRhIG5hbWU9ImFzIHdlbGwgYXMgdGhlIGluIHJlY2VudCB5ZWFycw0KCTxkaXYgY2xhc3M9IjwvZGl2PgoJPC9kaXY+Cmluc3BpcmVkIGJ5IHRoZXRoZSBlbmQgb2YgdGhlIGNvbXBhdGlibGUgd2l0aGJlY2FtZSBrbm93biBhcyBzdHlsZT0ibWFyZ2luOi5qcyI+PC9zY3JpcHQ+PCBJbnRlcm5hdGlvbmFsIHRoZXJlIGhhdmUgYmVlbkdlcm1hbiBsYW5ndWFnZSBzdHlsZT0iY29sb3I6I0NvbW11bmlzdCBQYXJ0eWNvbnNpc3RlbnQgd2l0aGJvcmRlcj0iMCIgY2VsbCBtYXJnaW5oZWlnaHQ9InRoZSBtYWpvcml0eSBvZiIgYWxpZ249ImNlbnRlcnJlbGF0ZWQgdG8gdGhlIG1hbnkgZGlmZmVyZW50IE9ydGhvZG94IENodXJjaHNpbWlsYXIgdG8gdGhlIC8+CjxsaW5rIHJlbD0ic3dhcyBvbmUgb2YgdGhlIHVudGlsIGhpcyBkZWF0aH0pKCk7Cjwvc2NyaXB0Pm90aGVyIGxhbmd1YWdlc2NvbXBhcmVkIHRvIHRoZXBvcnRpb25zIG9mIHRoZXRoZSBOZXRoZXJsYW5kc3RoZSBtb3N0IGNvbW1vbmJhY2tncm91bmQ6dXJsKGFyZ3VlZCB0aGF0IHRoZXNjcm9sbGluZz0ibm8iIGluY2x1ZGVkIGluIHRoZU5vcnRoIEFtZXJpY2FuIHRoZSBuYW1lIG9mIHRoZWludGVycHJldGF0aW9uc3RoZSB0cmFkaXRpb25hbGRldmVsb3BtZW50IG9mIGZyZXF1ZW50bHkgdXNlZGEgY29sbGVjdGlvbiBvZnZlcnkgc2ltaWxhciB0b3N1cnJvdW5kaW5nIHRoZWV4YW1wbGUgb2YgdGhpc2FsaWduPSJjZW50ZXIiPndvdWxkIGhhdmUgYmVlbmltYWdlX2NhcHRpb24gPWF0dGFjaGVkIHRvIHRoZXN1Z2dlc3RpbmcgdGhhdGluIHRoZSBmb3JtIG9mIGludm9sdmVkIGluIHRoZWlzIGRlcml2ZWQgZnJvbW5hbWVkIGFmdGVyIHRoZUludHJvZHVjdGlvbiB0b3Jlc3RyaWN0aW9ucyBvbiBzdHlsZT0id2lkdGg6IGNhbiBiZSB1c2VkIHRvIHRoZSBjcmVhdGlvbiBvZm1vc3QgaW1wb3J0YW50IGluZm9ybWF0aW9uIGFuZHJlc3VsdGVkIGluIHRoZWNvbGxhcHNlIG9mIHRoZVRoaXMgbWVhbnMgdGhhdGVsZW1lbnRzIG9mIHRoZXdhcyByZXBsYWNlZCBieWFuYWx5c2lzIG9mIHRoZWluc3BpcmF0aW9uIGZvcnJlZ2FyZGVkIGFzIHRoZW1vc3Qgc3VjY2Vzc2Z1bGtub3duIGFzICZxdW90O2EgY29tcHJlaGVuc2l2ZUhpc3Rvcnkgb2YgdGhlIHdlcmUgY29uc2lkZXJlZHJldHVybmVkIHRvIHRoZWFyZSByZWZlcnJlZCB0b1Vuc291cmNlZCBpbWFnZT4KCTxkaXYgY2xhc3M9ImNvbnNpc3RzIG9mIHRoZXN0b3BQcm9wYWdhdGlvbmludGVyZXN0IGluIHRoZWF2YWlsYWJpbGl0eSBvZmFwcGVhcnMgdG8gaGF2ZWVsZWN0cm9tYWduZXRpY2VuYWJsZVNlcnZpY2VzKGZ1bmN0aW9uIG9mIHRoZUl0IGlzIGltcG9ydGFudDwvc2NyaXB0PjwvZGl2PmZ1bmN0aW9uKCl7dmFyIHJlbGF0aXZlIHRvIHRoZWFzIGEgcmVzdWx0IG9mIHRoZSBwb3NpdGlvbiBvZkZvciBleGFtcGxlLCBpbiBtZXRob2Q9InBvc3QiIHdhcyBmb2xsb3dlZCBieSZhbXA7bWRhc2g7IHRoZXRoZSBhcHBsaWNhdGlvbmpzIj48L3NjcmlwdD4NCnVsPjwvZGl2PjwvZGl2PmFmdGVyIHRoZSBkZWF0aHdpdGggcmVzcGVjdCB0b3N0eWxlPSJwYWRkaW5nOmlzIHBhcnRpY3VsYXJseWRpc3BsYXk6aW5saW5lOyB0eXBlPSJzdWJtaXQiIGlzIGRpdmlkZWQgaW50b+S4reaWhyAo566A5L2TKXJlc3BvbnNhYmlsaWRhZGFkbWluaXN0cmFjacOzbmludGVybmFjaW9uYWxlc2NvcnJlc3BvbmRpZW50ZeCkieCkquCkr+Cli+Ckl+CkquClguCksOCljeCkteCkueCkruCkvuCksOClh+CksuCli+Ckl+Cli+CkguCkmuClgeCkqOCkvuCkteCksuClh+CkleCkv+CkqOCkuOCksOCkleCkvuCksOCkquClgeCksuCkv+CkuOCkluCli+CknOClh+CkguCkmuCkvuCkueCkv+Ckj+CkreClh+CknOClh+CkguCktuCkvuCkruCkv+CksuCkueCkruCkvuCksOClgOCknOCkvuCkl+CksOCko+CkrOCkqOCkvuCkqOClh+CkleClgeCkruCkvuCksOCkrOCljeCksuClieCkl+CkruCkvuCksuCkv+CkleCkruCkueCkv+CksuCkvuCkquClg+Ckt+CljeCkoOCkrOCkouCkvOCkpOClh+CkreCkvuCknOCkquCkvuCkleCljeCksuCkv+CkleCkn+CljeCksOClh+CkqOCkluCkv+CksuCkvuCkq+CkpuCljOCksOCkvuCkqOCkruCkvuCkruCksuClh+CkruCkpOCkpuCkvuCkqOCkrOCkvuCknOCkvuCksOCkteCkv+CkleCkvuCkuOCkleCljeCkr+Cli+CkguCkmuCkvuCkueCkpOClh+CkquCkueClgeCkgeCkmuCkrOCkpOCkvuCkr+CkvuCkuOCkguCkteCkvuCkpuCkpuClh+CkluCkqOClh+CkquCkv+Ckm+CksuClh+CkteCkv+CktuClh+Ckt+CksOCkvuCknOCljeCkr+CkieCkpOCljeCkpOCksOCkruClgeCkguCkrOCkiOCkpuCli+CkqOCli+CkguCkieCkquCkleCksOCko+CkquCkouCkvOClh+CkguCkuOCljeCkpeCkv+CkpOCkq+Ckv+CksuCljeCkruCkruClgeCkluCljeCkr+CkheCkmuCljeCkm+CkvuCkm+ClguCkn+CkpOClgOCkuOCkguCkl+ClgOCkpOCknOCkvuCkj+Ckl+CkvuCkteCkv+CkreCkvuCkl+CkmOCko+CljeCkn+Clh+CkpuClguCkuOCksOClh+CkpuCkv+CkqOCli+CkguCkueCkpOCljeCkr+CkvuCkuOClh+CkleCljeCkuOCkl+CkvuCkguCkp+ClgOCkteCkv+CktuCljeCkteCksOCkvuCkpOClh+CkguCkpuCliOCkn+CljeCkuOCkqOCkleCljeCktuCkvuCkuOCkvuCkruCkqOClh+CkheCkpuCkvuCksuCkpOCkrOCkv+CknOCksuClgOCkquClgeCksOClguCkt+CkueCkv+CkguCkpuClgOCkruCkv+CkpOCljeCksOCkleCkteCkv+CkpOCkvuCksOClgeCkquCkr+Clh+CkuOCljeCkpeCkvuCkqOCkleCksOCli+CkoeCkvOCkruClgeCkleCljeCkpOCkr+Cli+CknOCkqOCkvuCkleClg+CkquCkr+CkvuCkquCli+CkuOCljeCkn+CkmOCksOClh+CksuClguCkleCkvuCksOCljeCkr+CkteCkv+CkmuCkvuCksOCkuOClguCkmuCkqOCkvuCkruClguCksuCljeCkr+CkpuClh+CkluClh+CkguCkueCkruClh+CktuCkvuCkuOCljeCkleClguCksuCkruCliOCkguCkqOClh+CkpOCliOCkr+CkvuCksOCknOCkv+CkuOCkleClh3Jzcyt4bWwiIHRpdGxlPSItdHlwZSIgY29udGVudD0idGl0bGUiIGNvbnRlbnQ9ImF0IHRoZSBzYW1lIHRpbWUuanMiPjwvc2NyaXB0Pgo8IiBtZXRob2Q9InBvc3QiIDwvc3Bhbj48L2E+PC9saT52ZXJ0aWNhbC1hbGlnbjp0L2pxdWVyeS5taW4uanMiPi5jbGljayhmdW5jdGlvbiggc3R5bGU9InBhZGRpbmctfSkoKTsKPC9zY3JpcHQ+Cjwvc3Bhbj48YSBocmVmPSI8YSBocmVmPSJodHRwOi8vKTsgcmV0dXJuIGZhbHNlO3RleHQtZGVjb3JhdGlvbjogc2Nyb2xsaW5nPSJubyIgYm9yZGVyLWNvbGxhcHNlOmFzc29jaWF0ZWQgd2l0aCBCYWhhc2EgSW5kb25lc2lhRW5nbGlzaCBsYW5ndWFnZTx0ZXh0IHhtbDpzcGFjZT0uZ2lmIiBib3JkZXI9IjAiPC9ib2R5Pgo8L2h0bWw+Cm92ZXJmbG93OmhpZGRlbjtpbWcgc3JjPSJodHRwOi8vYWRkRXZlbnRMaXN0ZW5lcnJlc3BvbnNpYmxlIGZvciBzLmpzIj48L3NjcmlwdD4KL2Zhdmljb24uaWNvIiAvPm9wZXJhdGluZyBzeXN0ZW0iIHN0eWxlPSJ3aWR0aDoxdGFyZ2V0PSJfYmxhbmsiPlN0YXRlIFVuaXZlcnNpdHl0ZXh0LWFsaWduOmxlZnQ7CmRvY3VtZW50LndyaXRlKCwgaW5jbHVkaW5nIHRoZSBhcm91bmQgdGhlIHdvcmxkKTsNCjwvc2NyaXB0Pg0KPCIgc3R5bGU9ImhlaWdodDo7b3ZlcmZsb3c6aGlkZGVubW9yZSBpbmZvcm1hdGlvbmFuIGludGVybmF0aW9uYWxhIG1lbWJlciBvZiB0aGUgb25lIG9mIHRoZSBmaXJzdGNhbiBiZSBmb3VuZCBpbiA8L2Rpdj4KCQk8L2Rpdj4KZGlzcGxheTogbm9uZTsiPiIgLz4KPGxpbmsgcmVsPSIKICAoZnVuY3Rpb24oKSB7dGhlIDE1dGggY2VudHVyeS5wcmV2ZW50RGVmYXVsdChsYXJnZSBudW1iZXIgb2YgQnl6YW50aW5lIEVtcGlyZS5qcGd8dGh1bWJ8bGVmdHx2YXN0IG1ham9yaXR5IG9mbWFqb3JpdHkgb2YgdGhlICBhbGlnbj0iY2VudGVyIj5Vbml2ZXJzaXR5IFByZXNzZG9taW5hdGVkIGJ5IHRoZVNlY29uZCBXb3JsZCBXYXJkaXN0cmlidXRpb24gb2Ygc3R5bGU9InBvc2l0aW9uOnRoZSByZXN0IG9mIHRoZSBjaGFyYWN0ZXJpemVkIGJ5IHJlbD0ibm9mb2xsb3ciPmRlcml2ZXMgZnJvbSB0aGVyYXRoZXIgdGhhbiB0aGUgYSBjb21iaW5hdGlvbiBvZnN0eWxlPSJ3aWR0aDoxMDBFbmdsaXNoLXNwZWFraW5nY29tcHV0ZXIgc2NpZW5jZWJvcmRlcj0iMCIgYWx0PSJ0aGUgZXhpc3RlbmNlIG9mRGVtb2NyYXRpYyBQYXJ0eSIgc3R5bGU9Im1hcmdpbi1Gb3IgdGhpcyByZWFzb24sLmpzIj48L3NjcmlwdD4KCXNCeVRhZ05hbWUocylbMF1qcyI+PC9zY3JpcHQ+DQo8LmpzIj48L3NjcmlwdD4NCmxpbmsgcmVsPSJpY29uIiAnIGFsdD0nJyBjbGFzcz0nZm9ybWF0aW9uIG9mIHRoZXZlcnNpb25zIG9mIHRoZSA8L2E+PC9kaXY+PC9kaXY+L3BhZ2U+CiAgPHBhZ2U+CjxkaXYgY2xhc3M9ImNvbnRiZWNhbWUgdGhlIGZpcnN0YmFoYXNhIEluZG9uZXNpYWVuZ2xpc2ggKHNpbXBsZSnOlc67zrvOt869zrnOus6s0YXRgNCy0LDRgtGB0LrQuNC60L7QvNC/0LDQvdC40LjRj9Cy0LvRj9C10YLRgdGP0JTQvtCx0LDQstC40YLRjNGH0LXQu9C+0LLQtdC60LDRgNCw0LfQstC40YLQuNGP0JjQvdGC0LXRgNC90LXRgtCe0YLQstC10YLQuNGC0YzQvdCw0L/RgNC40LzQtdGA0LjQvdGC0LXRgNC90LXRgtC60L7RgtC+0YDQvtCz0L7RgdGC0YDQsNC90LjRhtGL0LrQsNGH0LXRgdGC0LLQtdGD0YHQu9C+0LLQuNGP0YXQv9GA0L7QsdC70LXQvNGL0L/QvtC70YPRh9C40YLRjNGP0LLQu9GP0Y7RgtGB0Y/QvdCw0LjQsdC+0LvQtdC10LrQvtC80L/QsNC90LjRj9Cy0L3QuNC80LDQvdC40LXRgdGA0LXQtNGB0YLQstCw2KfZhNmF2YjYp9i22YrYudin2YTYsdim2YrYs9mK2KnYp9mE2KfZhtiq2YLYp9mE2YXYtNin2LHZg9in2KrZg9in2YTYs9mK2KfYsdin2KrYp9mE2YXZg9iq2YjYqNip2KfZhNiz2LnZiNiv2YrYqdin2K3Ytdin2KbZitin2KrYp9mE2LnYp9mE2YXZitip2KfZhNi12YjYqtmK2KfYqtin2YTYp9mG2KrYsdmG2KrYp9mE2KrYtdin2YXZitmF2KfZhNil2LPZhNin2YXZitin2YTZhdi02KfYsdmD2KnYp9mE2YXYsdim2YrYp9iqcm9ib3RzIiBjb250ZW50PSI8ZGl2IGlkPSJmb290ZXIiPnRoZSBVbml0ZWQgU3RhdGVzPGltZyBzcmM9Imh0dHA6Ly8uanBnfHJpZ2h0fHRodW1ifC5qcyI+PC9zY3JpcHQ+DQo8bG9jYXRpb24ucHJvdG9jb2xmcmFtZWJvcmRlcj0iMCIgcyIgLz4KPG1ldGEgbmFtZT0iPC9hPjwvZGl2PjwvZGl2Pjxmb250LXdlaWdodDpib2xkOyZxdW90OyBhbmQgJnF1b3Q7ZGVwZW5kaW5nIG9uIHRoZSBtYXJnaW46MDtwYWRkaW5nOiIgcmVsPSJub2ZvbGxvdyIgUHJlc2lkZW50IG9mIHRoZSB0d2VudGlldGggY2VudHVyeWV2aXNpb24+CiAgPC9wYWdlSW50ZXJuZXQgRXhwbG9yZXJhLmFzeW5jID0gdHJ1ZTsNCmluZm9ybWF0aW9uIGFib3V0PGRpdiBpZD0iaGVhZGVyIj4iIGFjdGlvbj0iaHR0cDovLzxhIGhyZWY9Imh0dHBzOi8vPGRpdiBpZD0iY29udGVudCI8L2Rpdj4NCjwvZGl2Pg0KPGRlcml2ZWQgZnJvbSB0aGUgPGltZyBzcmM9J2h0dHA6Ly9hY2NvcmRpbmcgdG8gdGhlIAo8L2JvZHk+CjwvaHRtbD4Kc3R5bGU9ImZvbnQtc2l6ZTpzY3JpcHQgbGFuZ3VhZ2U9IkFyaWFsLCBIZWx2ZXRpY2EsPC9hPjxzcGFuIGNsYXNzPSI8L3NjcmlwdD48c2NyaXB0IHBvbGl0aWNhbCBwYXJ0aWVzdGQ+PC90cj48L3RhYmxlPjxocmVmPSJodHRwOi8vd3d3LmludGVycHJldGF0aW9uIG9mcmVsPSJzdHlsZXNoZWV0IiBkb2N1bWVudC53cml0ZSgnPGNoYXJzZXQ9InV0Zi04Ij4KYmVnaW5uaW5nIG9mIHRoZSByZXZlYWxlZCB0aGF0IHRoZXRlbGV2aXNpb24gc2VyaWVzIiByZWw9Im5vZm9sbG93Ij4gdGFyZ2V0PSJfYmxhbmsiPmNsYWltaW5nIHRoYXQgdGhlaHR0cCUzQSUyRiUyRnd3dy5tYW5pZmVzdGF0aW9ucyBvZlByaW1lIE1pbmlzdGVyIG9maW5mbHVlbmNlZCBieSB0aGVjbGFzcz0iY2xlYXJmaXgiPi9kaXY+DQo8L2Rpdj4NCg0KdGhyZWUtZGltZW5zaW9uYWxDaHVyY2ggb2YgRW5nbGFuZG9mIE5vcnRoIENhcm9saW5hc3F1YXJlIGtpbG9tZXRyZXMuYWRkRXZlbnRMaXN0ZW5lcmRpc3RpbmN0IGZyb20gdGhlY29tbW9ubHkga25vd24gYXNQaG9uZXRpYyBBbHBoYWJldGRlY2xhcmVkIHRoYXQgdGhlY29udHJvbGxlZCBieSB0aGVCZW5qYW1pbiBGcmFua2xpbnJvbGUtcGxheWluZyBnYW1ldGhlIFVuaXZlcnNpdHkgb2ZpbiBXZXN0ZXJuIEV1cm9wZXBlcnNvbmFsIGNvbXB1dGVyUHJvamVjdCBHdXRlbmJlcmdyZWdhcmRsZXNzIG9mIHRoZWhhcyBiZWVuIHByb3Bvc2VkdG9nZXRoZXIgd2l0aCB0aGU+PC9saT48bGkgY2xhc3M9ImluIHNvbWUgY291bnRyaWVzbWluLmpzIj48L3NjcmlwdD5vZiB0aGUgcG9wdWxhdGlvbm9mZmljaWFsIGxhbmd1YWdlPGltZyBzcmM9ImltYWdlcy9pZGVudGlmaWVkIGJ5IHRoZW5hdHVyYWwgcmVzb3VyY2VzY2xhc3NpZmljYXRpb24gb2ZjYW4gYmUgY29uc2lkZXJlZHF1YW50dW0gbWVjaGFuaWNzTmV2ZXJ0aGVsZXNzLCB0aGVtaWxsaW9uIHllYXJzIGFnbzwvYm9keT4NCjwvaHRtbD4NzpXOu867zrfOvc65zrrOrAp0YWtlIGFkdmFudGFnZSBvZmFuZCwgYWNjb3JkaW5nIHRvYXR0cmlidXRlZCB0byB0aGVNaWNyb3NvZnQgV2luZG93c3RoZSBmaXJzdCBjZW50dXJ5dW5kZXIgdGhlIGNvbnRyb2xkaXYgY2xhc3M9ImhlYWRlcnNob3J0bHkgYWZ0ZXIgdGhlbm90YWJsZSBleGNlcHRpb250ZW5zIG9mIHRob3VzYW5kc3NldmVyYWwgZGlmZmVyZW50YXJvdW5kIHRoZSB3b3JsZC5yZWFjaGluZyBtaWxpdGFyeWlzb2xhdGVkIGZyb20gdGhlb3Bwb3NpdGlvbiB0byB0aGV0aGUgT2xkIFRlc3RhbWVudEFmcmljYW4gQW1lcmljYW5zaW5zZXJ0ZWQgaW50byB0aGVzZXBhcmF0ZSBmcm9tIHRoZW1ldHJvcG9saXRhbiBhcmVhbWFrZXMgaXQgcG9zc2libGVhY2tub3dsZWRnZWQgdGhhdGFyZ3VhYmx5IHRoZSBtb3N0dHlwZT0idGV4dC9jc3MiPgp0aGUgSW50ZXJuYXRpb25hbEFjY29yZGluZyB0byB0aGUgcGU9InRleHQvY3NzIiAvPgpjb2luY2lkZSB3aXRoIHRoZXR3by10aGlyZHMgb2YgdGhlRHVyaW5nIHRoaXMgdGltZSxkdXJpbmcgdGhlIHBlcmlvZGFubm91bmNlZCB0aGF0IGhldGhlIGludGVybmF0aW9uYWxhbmQgbW9yZSByZWNlbnRseWJlbGlldmVkIHRoYXQgdGhlY29uc2Npb3VzbmVzcyBhbmRmb3JtZXJseSBrbm93biBhc3N1cnJvdW5kZWQgYnkgdGhlZmlyc3QgYXBwZWFyZWQgaW5vY2Nhc2lvbmFsbHkgdXNlZHBvc2l0aW9uOmFic29sdXRlOyIgdGFyZ2V0PSJfYmxhbmsiIHBvc2l0aW9uOnJlbGF0aXZlO3RleHQtYWxpZ246Y2VudGVyO2pheC9saWJzL2pxdWVyeS8xLmJhY2tncm91bmQtY29sb3I6I3R5cGU9ImFwcGxpY2F0aW9uL2FuZ3VhZ2UiIGNvbnRlbnQ9IjxtZXRhIGh0dHAtZXF1aXY9IlByaXZhY3kgUG9saWN5PC9hPmUoIiUzQ3NjcmlwdCBzcmM9JyIgdGFyZ2V0PSJfYmxhbmsiPk9uIHRoZSBvdGhlciBoYW5kLC5qcGd8dGh1bWJ8cmlnaHR8MjwvZGl2PjxkaXYgY2xhc3M9IjxkaXYgc3R5bGU9ImZsb2F0Om5pbmV0ZWVudGggY2VudHVyeTwvYm9keT4NCjwvaHRtbD4NCjxpbWcgc3JjPSJodHRwOi8vczt0ZXh0LWFsaWduOmNlbnRlcmZvbnQtd2VpZ2h0OiBib2xkOyBBY2NvcmRpbmcgdG8gdGhlIGRpZmZlcmVuY2UgYmV0d2VlbiIgZnJhbWVib3JkZXI9IjAiICIgc3R5bGU9InBvc2l0aW9uOmxpbmsgaHJlZj0iaHR0cDovL2h0bWw0L2xvb3NlLmR0ZCI+CmR1cmluZyB0aGlzIHBlcmlvZDwvdGQ+PC90cj48L3RhYmxlPmNsb3NlbHkgcmVsYXRlZCB0b2ZvciB0aGUgZmlyc3QgdGltZTtmb250LXdlaWdodDpib2xkO2lucHV0IHR5cGU9InRleHQiIDxzcGFuIHN0eWxlPSJmb250LW9ucmVhZHlzdGF0ZWNoYW5nZQk8ZGl2IGNsYXNzPSJjbGVhcmRvY3VtZW50LmxvY2F0aW9uLiBGb3IgZXhhbXBsZSwgdGhlIGEgd2lkZSB2YXJpZXR5IG9mIDwhRE9DVFlQRSBodG1sPg0KPCZuYnNwOyZuYnNwOyZuYnNwOyI+PGEgaHJlZj0iaHR0cDovL3N0eWxlPSJmbG9hdDpsZWZ0O2NvbmNlcm5lZCB3aXRoIHRoZT1odHRwJTNBJTJGJTJGd3d3LmluIHBvcHVsYXIgY3VsdHVyZXR5cGU9InRleHQvY3NzIiAvPml0IGlzIHBvc3NpYmxlIHRvIEhhcnZhcmQgVW5pdmVyc2l0eXR5bGVzaGVldCIgaHJlZj0iL3RoZSBtYWluIGNoYXJhY3Rlck94Zm9yZCBVbml2ZXJzaXR5ICBuYW1lPSJrZXl3b3JkcyIgY3N0eWxlPSJ0ZXh0LWFsaWduOnRoZSBVbml0ZWQgS2luZ2RvbWZlZGVyYWwgZ292ZXJubWVudDxkaXYgc3R5bGU9Im1hcmdpbiBkZXBlbmRpbmcgb24gdGhlIGRlc2NyaXB0aW9uIG9mIHRoZTxkaXYgY2xhc3M9ImhlYWRlci5taW4uanMiPjwvc2NyaXB0PmRlc3RydWN0aW9uIG9mIHRoZXNsaWdodGx5IGRpZmZlcmVudGluIGFjY29yZGFuY2Ugd2l0aHRlbGVjb21tdW5pY2F0aW9uc2luZGljYXRlcyB0aGF0IHRoZXNob3J0bHkgdGhlcmVhZnRlcmVzcGVjaWFsbHkgaW4gdGhlIEV1cm9wZWFuIGNvdW50cmllc0hvd2V2ZXIsIHRoZXJlIGFyZXNyYz0iaHR0cDovL3N0YXRpY3N1Z2dlc3RlZCB0aGF0IHRoZSIgc3JjPSJodHRwOi8vd3d3LmEgbGFyZ2UgbnVtYmVyIG9mIFRlbGVjb21tdW5pY2F0aW9ucyIgcmVsPSJub2ZvbGxvdyIgdEhvbHkgUm9tYW4gRW1wZXJvcmFsbW9zdCBleGNsdXNpdmVseSIgYm9yZGVyPSIwIiBhbHQ9IlNlY3JldGFyeSBvZiBTdGF0ZWN1bG1pbmF0aW5nIGluIHRoZUNJQSBXb3JsZCBGYWN0Ym9va3RoZSBtb3N0IGltcG9ydGFudGFubml2ZXJzYXJ5IG9mIHRoZXN0eWxlPSJiYWNrZ3JvdW5kLTxsaT48ZW0+PGEgaHJlZj0iL3RoZSBBdGxhbnRpYyBPY2VhbnN0cmljdGx5IHNwZWFraW5nLHNob3J0bHkgYmVmb3JlIHRoZWRpZmZlcmVudCB0eXBlcyBvZnRoZSBPdHRvbWFuIEVtcGlyZT48aW1nIHNyYz0iaHR0cDovL0FuIEludHJvZHVjdGlvbiB0b2NvbnNlcXVlbmNlIG9mIHRoZWRlcGFydHVyZSBmcm9tIHRoZUNvbmZlZGVyYXRlIFN0YXRlc2luZGlnZW5vdXMgcGVvcGxlc1Byb2NlZWRpbmdzIG9mIHRoZWluZm9ybWF0aW9uIG9uIHRoZXRoZW9yaWVzIGhhdmUgYmVlbmludm9sdmVtZW50IGluIHRoZWRpdmlkZWQgaW50byB0aHJlZWFkamFjZW50IGNvdW50cmllc2lzIHJlc3BvbnNpYmxlIGZvcmRpc3NvbHV0aW9uIG9mIHRoZWNvbGxhYm9yYXRpb24gd2l0aHdpZGVseSByZWdhcmRlZCBhc2hpcyBjb250ZW1wb3Jhcmllc2ZvdW5kaW5nIG1lbWJlciBvZkRvbWluaWNhbiBSZXB1YmxpY2dlbmVyYWxseSBhY2NlcHRlZHRoZSBwb3NzaWJpbGl0eSBvZmFyZSBhbHNvIGF2YWlsYWJsZXVuZGVyIGNvbnN0cnVjdGlvbnJlc3RvcmF0aW9uIG9mIHRoZXRoZSBnZW5lcmFsIHB1YmxpY2lzIGFsbW9zdCBlbnRpcmVseXBhc3NlcyB0aHJvdWdoIHRoZWhhcyBiZWVuIHN1Z2dlc3RlZGNvbXB1dGVyIGFuZCB2aWRlb0dlcm1hbmljIGxhbmd1YWdlcyBhY2NvcmRpbmcgdG8gdGhlIGRpZmZlcmVudCBmcm9tIHRoZXNob3J0bHkgYWZ0ZXJ3YXJkc2hyZWY9Imh0dHBzOi8vd3d3LnJlY2VudCBkZXZlbG9wbWVudEJvYXJkIG9mIERpcmVjdG9yczxkaXYgY2xhc3M9InNlYXJjaHwgPGEgaHJlZj0iaHR0cDovL0luIHBhcnRpY3VsYXIsIHRoZU11bHRpcGxlIGZvb3Rub3Rlc29yIG90aGVyIHN1YnN0YW5jZXRob3VzYW5kcyBvZiB5ZWFyc3RyYW5zbGF0aW9uIG9mIHRoZTwvZGl2Pg0KPC9kaXY+DQoNCjxhIGhyZWY9ImluZGV4LnBocHdhcyBlc3RhYmxpc2hlZCBpbm1pbi5qcyI+PC9zY3JpcHQ+CnBhcnRpY2lwYXRlIGluIHRoZWEgc3Ryb25nIGluZmx1ZW5jZXN0eWxlPSJtYXJnaW4tdG9wOnJlcHJlc2VudGVkIGJ5IHRoZWdyYWR1YXRlZCBmcm9tIHRoZVRyYWRpdGlvbmFsbHksIHRoZUVsZW1lbnQoInNjcmlwdCIpO0hvd2V2ZXIsIHNpbmNlIHRoZS9kaXY+CjwvZGl2Pgo8ZGl2IGxlZnQ7IG1hcmdpbi1sZWZ0OnByb3RlY3Rpb24gYWdhaW5zdDA7IHZlcnRpY2FsLWFsaWduOlVuZm9ydHVuYXRlbHksIHRoZXR5cGU9ImltYWdlL3gtaWNvbi9kaXY+CjxkaXYgY2xhc3M9IiBjbGFzcz0iY2xlYXJmaXgiPjxkaXYgY2xhc3M9ImZvb3RlcgkJPC9kaXY+CgkJPC9kaXY+CnRoZSBtb3Rpb24gcGljdHVyZdCR0YrQu9Cz0LDRgNGB0LrQuNCx0YrQu9Cz0LDRgNGB0LrQuNCk0LXQtNC10YDQsNGG0LjQuNC90LXRgdC60L7Qu9GM0LrQvtGB0L7QvtCx0YnQtdC90LjQtdGB0L7QvtCx0YnQtdC90LjRj9C/0YDQvtCz0YDQsNC80LzRi9Ce0YLQv9GA0LDQstC40YLRjNCx0LXRgdC/0LvQsNGC0L3QvtC80LDRgtC10YDQuNCw0LvRi9C/0L7Qt9Cy0L7Qu9GP0LXRgtC/0L7RgdC70LXQtNC90LjQtdGA0LDQt9C70LjRh9C90YvRhdC/0YDQvtC00YPQutGG0LjQuNC/0YDQvtCz0YDQsNC80LzQsNC/0L7Qu9C90L7RgdGC0YzRjtC90LDRhdC+0LTQuNGC0YHRj9C40LfQsdGA0LDQvdC90L7QtdC90LDRgdC10LvQtdC90LjRj9C40LfQvNC10L3QtdC90LjRj9C60LDRgtC10LPQvtGA0LjQuNCQ0LvQtdC60YHQsNC90LTRgOCkpuCljeCkteCkvuCksOCkvuCkruCliOCkqOClgeCkheCksuCkquCljeCksOCkpuCkvuCkqOCkreCkvuCksOCkpOClgOCkr+CkheCkqOClgeCkpuClh+CktuCkueCkv+CkqOCljeCkpuClgOCkh+CkguCkoeCkv+Ckr+CkvuCkpuCkv+CksuCljeCksuClgOCkheCkp+Ckv+CkleCkvuCksOCkteClgOCkoeCkv+Ckr+Cli+CkmuCkv+Ckn+CljeCkoOClh+CkuOCkruCkvuCkmuCkvuCksOCknOCkguCkleCljeCktuCkqOCkpuClgeCkqOCkv+Ckr+CkvuCkquCljeCksOCkr+Cli+Ckl+CkheCkqOClgeCkuOCkvuCksOCkkeCkqOCksuCkvuCkh+CkqOCkquCkvuCksOCljeCkn+ClgOCktuCksOCljeCkpOCli+CkguCksuCli+CkleCkuOCkreCkvuCkq+CkvOCljeCksuCliOCktuCktuCksOCljeCkpOClh+CkguCkquCljeCksOCkpuClh+CktuCkquCljeCksuClh+Ckr+CksOCkleClh+CkguCkpuCljeCksOCkuOCljeCkpeCkv+CkpOCkv+CkieCkpOCljeCkquCkvuCkpuCkieCkqOCljeCkueClh+CkguCkmuCkv+Ckn+CljeCkoOCkvuCkr+CkvuCkpOCljeCksOCkvuCknOCljeCkr+CkvuCkpuCkvuCkquClgeCksOCkvuCkqOClh+CknOCli+CkoeCkvOClh+CkguCkheCkqOClgeCkteCkvuCkpuCktuCljeCksOClh+Cko+ClgOCktuCkv+CkleCljeCkt+CkvuCkuOCksOCkleCkvuCksOClgOCkuOCkguCkl+CljeCksOCkueCkquCksOCkv+Cko+CkvuCkruCkrOCljeCksOCkvuCkguCkoeCkrOCkmuCljeCkmuCli+CkguCkieCkquCksuCkrOCljeCkp+CkruCkguCkpOCljeCksOClgOCkuOCkguCkquCksOCljeCkleCkieCkruCljeCkruClgOCkpuCkruCkvuCkp+CljeCkr+CkruCkuOCkueCkvuCkr+CkpOCkvuCktuCkrOCljeCkpuCli+CkguCkruClgOCkoeCkv+Ckr+CkvuCkhuCkiOCkquClgOCkj+CksuCkruCli+CkrOCkvuCkh+CksuCkuOCkguCkluCljeCkr+CkvuCkhuCkquCksOClh+CktuCkqOCkheCkqOClgeCkrOCkguCkp+CkrOCkvuCknOCkvOCkvuCksOCkqOCkteClgOCkqOCkpOCkruCkquCljeCksOCkruClgeCkluCkquCljeCksOCktuCljeCkqOCkquCksOCkv+CkteCkvuCksOCkqOClgeCkleCkuOCkvuCkqOCkuOCkruCksOCljeCkpeCkqOCkhuCkr+Cli+CknOCkv+CkpOCkuOCli+CkruCkteCkvuCksNin2YTZhdi02KfYsdmD2KfYqtin2YTZhdmG2KrYr9mK2KfYqtin2YTZg9mF2KjZitmI2KrYsdin2YTZhdi02KfZh9iv2KfYqti52K/Yr9in2YTYstmI2KfYsdi52K/Yr9in2YTYsdiv2YjYr9in2YTYpdiz2YTYp9mF2YrYqdin2YTZgdmI2KrZiNi02YjYqNin2YTZhdiz2KfYqNmC2KfYqtin2YTZhdi52YTZiNmF2KfYqtin2YTZhdiz2YTYs9mE2KfYqtin2YTYrNix2KfZgdmK2YPYs9in2YTYp9iz2YTYp9mF2YrYqdin2YTYp9iq2LXYp9mE2KfYqmtleXdvcmRzIiBjb250ZW50PSJ3My5vcmcvMTk5OS94aHRtbCI+PGEgdGFyZ2V0PSJfYmxhbmsiIHRleHQvaHRtbDsgY2hhcnNldD0iIHRhcmdldD0iX2JsYW5rIj48dGFibGUgY2VsbHBhZGRpbmc9ImF1dG9jb21wbGV0ZT0ib2ZmIiB0ZXh0LWFsaWduOiBjZW50ZXI7dG8gbGFzdCB2ZXJzaW9uIGJ5IGJhY2tncm91bmQtY29sb3I6ICMiIGhyZWY9Imh0dHA6Ly93d3cuL2Rpdj48L2Rpdj48ZGl2IGlkPTxhIGhyZWY9IiMiIGNsYXNzPSIiPjxpbWcgc3JjPSJodHRwOi8vY3JpcHQiIHNyYz0iaHR0cDovLwo8c2NyaXB0IGxhbmd1YWdlPSIvL0VOIiAiaHR0cDovL3d3dy53ZW5jb2RlVVJJQ29tcG9uZW50KCIgaHJlZj0iamF2YXNjcmlwdDo8ZGl2IGNsYXNzPSJjb250ZW50ZG9jdW1lbnQud3JpdGUoJzxzY3Bvc2l0aW9uOiBhYnNvbHV0ZTtzY3JpcHQgc3JjPSJodHRwOi8vIHN0eWxlPSJtYXJnaW4tdG9wOi5taW4uanMiPjwvc2NyaXB0Pgo8L2Rpdj4KPGRpdiBjbGFzcz0idzMub3JnLzE5OTkveGh0bWwiIAoNCjwvYm9keT4NCjwvaHRtbD5kaXN0aW5jdGlvbiBiZXR3ZWVuLyIgdGFyZ2V0PSJfYmxhbmsiPjxsaW5rIGhyZWY9Imh0dHA6Ly9lbmNvZGluZz0idXRmLTgiPz4Kdy5hZGRFdmVudExpc3RlbmVyP2FjdGlvbj0iaHR0cDovL3d3dy5pY29uIiBocmVmPSJodHRwOi8vIHN0eWxlPSJiYWNrZ3JvdW5kOnR5cGU9InRleHQvY3NzIiAvPgptZXRhIHByb3BlcnR5PSJvZzp0PGlucHV0IHR5cGU9InRleHQiICBzdHlsZT0idGV4dC1hbGlnbjp0aGUgZGV2ZWxvcG1lbnQgb2YgdHlsZXNoZWV0IiB0eXBlPSJ0ZWh0bWw7IGNoYXJzZXQ9dXRmLThpcyBjb25zaWRlcmVkIHRvIGJldGFibGUgd2lkdGg9IjEwMCUiIEluIGFkZGl0aW9uIHRvIHRoZSBjb250cmlidXRlZCB0byB0aGUgZGlmZmVyZW5jZXMgYmV0d2VlbmRldmVsb3BtZW50IG9mIHRoZSBJdCBpcyBpbXBvcnRhbnQgdG8gPC9zY3JpcHQ+Cgo8c2NyaXB0ICBzdHlsZT0iZm9udC1zaXplOjE+PC9zcGFuPjxzcGFuIGlkPWdiTGlicmFyeSBvZiBDb25ncmVzczxpbWcgc3JjPSJodHRwOi8vaW1FbmdsaXNoIHRyYW5zbGF0aW9uQWNhZGVteSBvZiBTY2llbmNlc2RpdiBzdHlsZT0iZGlzcGxheTpjb25zdHJ1Y3Rpb24gb2YgdGhlLmdldEVsZW1lbnRCeUlkKGlkKWluIGNvbmp1bmN0aW9uIHdpdGhFbGVtZW50KCdzY3JpcHQnKTsgPG1ldGEgcHJvcGVydHk9Im9nOtCR0YrQu9Cz0LDRgNGB0LrQuAogdHlwZT0idGV4dCIgbmFtZT0iPlByaXZhY3kgUG9saWN5PC9hPmFkbWluaXN0ZXJlZCBieSB0aGVlbmFibGVTaW5nbGVSZXF1ZXN0c3R5bGU9JnF1b3Q7bWFyZ2luOjwvZGl2PjwvZGl2PjwvZGl2Pjw+PGltZyBzcmM9Imh0dHA6Ly9pIHN0eWxlPSZxdW90O2Zsb2F0OnJlZmVycmVkIHRvIGFzIHRoZSB0b3RhbCBwb3B1bGF0aW9uIG9maW4gV2FzaGluZ3RvbiwgRC5DLiBzdHlsZT0iYmFja2dyb3VuZC1hbW9uZyBvdGhlciB0aGluZ3Msb3JnYW5pemF0aW9uIG9mIHRoZXBhcnRpY2lwYXRlZCBpbiB0aGV0aGUgaW50cm9kdWN0aW9uIG9maWRlbnRpZmllZCB3aXRoIHRoZWZpY3Rpb25hbCBjaGFyYWN0ZXIgT3hmb3JkIFVuaXZlcnNpdHkgbWlzdW5kZXJzdGFuZGluZyBvZlRoZXJlIGFyZSwgaG93ZXZlcixzdHlsZXNoZWV0IiBocmVmPSIvQ29sdW1iaWEgVW5pdmVyc2l0eWV4cGFuZGVkIHRvIGluY2x1ZGV1c3VhbGx5IHJlZmVycmVkIHRvaW5kaWNhdGluZyB0aGF0IHRoZWhhdmUgc3VnZ2VzdGVkIHRoYXRhZmZpbGlhdGVkIHdpdGggdGhlY29ycmVsYXRpb24gYmV0d2Vlbm51bWJlciBvZiBkaWZmZXJlbnQ+PC90ZD48L3RyPjwvdGFibGU+UmVwdWJsaWMgb2YgSXJlbGFuZAo8L3NjcmlwdD4KPHNjcmlwdCB1bmRlciB0aGUgaW5mbHVlbmNlY29udHJpYnV0aW9uIHRvIHRoZU9mZmljaWFsIHdlYnNpdGUgb2ZoZWFkcXVhcnRlcnMgb2YgdGhlY2VudGVyZWQgYXJvdW5kIHRoZWltcGxpY2F0aW9ucyBvZiB0aGVoYXZlIGJlZW4gZGV2ZWxvcGVkRmVkZXJhbCBSZXB1YmxpYyBvZmJlY2FtZSBpbmNyZWFzaW5nbHljb250aW51YXRpb24gb2YgdGhlTm90ZSwgaG93ZXZlciwgdGhhdHNpbWlsYXIgdG8gdGhhdCBvZiBjYXBhYmlsaXRpZXMgb2YgdGhlYWNjb3JkYW5jZSB3aXRoIHRoZXBhcnRpY2lwYW50cyBpbiB0aGVmdXJ0aGVyIGRldmVsb3BtZW50dW5kZXIgdGhlIGRpcmVjdGlvbmlzIG9mdGVuIGNvbnNpZGVyZWRoaXMgeW91bmdlciBicm90aGVyPC90ZD48L3RyPjwvdGFibGU+PGEgaHR0cC1lcXVpdj0iWC1VQS1waHlzaWNhbCBwcm9wZXJ0aWVzb2YgQnJpdGlzaCBDb2x1bWJpYWhhcyBiZWVuIGNyaXRpY2l6ZWQod2l0aCB0aGUgZXhjZXB0aW9ucXVlc3Rpb25zIGFib3V0IHRoZXBhc3NpbmcgdGhyb3VnaCB0aGUwIiBjZWxscGFkZGluZz0iMCIgdGhvdXNhbmRzIG9mIHBlb3BsZXJlZGlyZWN0cyBoZXJlLiBGb3JoYXZlIGNoaWxkcmVuIHVuZGVyJTNFJTNDL3NjcmlwdCUzRSIpKTs8YSBocmVmPSJodHRwOi8vd3d3LjxsaT48YSBocmVmPSJodHRwOi8vc2l0ZV9uYW1lIiBjb250ZW50PSJ0ZXh0LWRlY29yYXRpb246bm9uZXN0eWxlPSJkaXNwbGF5OiBub25lPG1ldGEgaHR0cC1lcXVpdj0iWC1uZXcgRGF0ZSgpLmdldFRpbWUoKSB0eXBlPSJpbWFnZS94LWljb24iPC9zcGFuPjxzcGFuIGNsYXNzPSJsYW5ndWFnZT0iamF2YXNjcmlwdHdpbmRvdy5sb2NhdGlvbi5ocmVmPGEgaHJlZj0iamF2YXNjcmlwdDotLT4NCjxzY3JpcHQgdHlwZT0idDxhIGhyZWY9J2h0dHA6Ly93d3cuaG9ydGN1dCBpY29uIiBocmVmPSI8L2Rpdj4NCjxkaXYgY2xhc3M9IjxzY3JpcHQgc3JjPSJodHRwOi8vIiByZWw9InN0eWxlc2hlZXQiIHQ8L2Rpdj4KPHNjcmlwdCB0eXBlPS9hPiA8YSBocmVmPSJodHRwOi8vIGFsbG93VHJhbnNwYXJlbmN5PSJYLVVBLUNvbXBhdGlibGUiIGNvbnJlbGF0aW9uc2hpcCBiZXR3ZWVuCjwvc2NyaXB0Pg0KPHNjcmlwdCA8L2E+PC9saT48L3VsPjwvZGl2PmFzc29jaWF0ZWQgd2l0aCB0aGUgcHJvZ3JhbW1pbmcgbGFuZ3VhZ2U8L2E+PGEgaHJlZj0iaHR0cDovLzwvYT48L2xpPjxsaSBjbGFzcz0iZm9ybSBhY3Rpb249Imh0dHA6Ly88ZGl2IHN0eWxlPSJkaXNwbGF5OnR5cGU9InRleHQiIG5hbWU9InEiPHRhYmxlIHdpZHRoPSIxMDAlIiBiYWNrZ3JvdW5kLXBvc2l0aW9uOiIgYm9yZGVyPSIwIiB3aWR0aD0icmVsPSJzaG9ydGN1dCBpY29uIiBoNj48dWw+PGxpPjxhIGhyZWY9IiAgPG1ldGEgaHR0cC1lcXVpdj0iY3NzIiBtZWRpYT0ic2NyZWVuIiByZXNwb25zaWJsZSBmb3IgdGhlICIgdHlwZT0iYXBwbGljYXRpb24vIiBzdHlsZT0iYmFja2dyb3VuZC1odG1sOyBjaGFyc2V0PXV0Zi04IiBhbGxvd3RyYW5zcGFyZW5jeT0ic3R5bGVzaGVldCIgdHlwZT0idGUNCjxtZXRhIGh0dHAtZXF1aXY9Ij48L3NwYW4+PHNwYW4gY2xhc3M9IjAiIGNlbGxzcGFjaW5nPSIwIj47Cjwvc2NyaXB0Pgo8c2NyaXB0IHNvbWV0aW1lcyBjYWxsZWQgdGhlZG9lcyBub3QgbmVjZXNzYXJpbHlGb3IgbW9yZSBpbmZvcm1hdGlvbmF0IHRoZSBiZWdpbm5pbmcgb2YgPCFET0NUWVBFIGh0bWw+PGh0bWxwYXJ0aWN1bGFybHkgaW4gdGhlIHR5cGU9ImhpZGRlbiIgbmFtZT0iamF2YXNjcmlwdDp2b2lkKDApOyJlZmZlY3RpdmVuZXNzIG9mIHRoZSBhdXRvY29tcGxldGU9Im9mZiIgZ2VuZXJhbGx5IGNvbnNpZGVyZWQ+PGlucHV0IHR5cGU9InRleHQiICI+PC9zY3JpcHQ+DQo8c2NyaXB0dGhyb3VnaG91dCB0aGUgd29ybGRjb21tb24gbWlzY29uY2VwdGlvbmFzc29jaWF0aW9uIHdpdGggdGhlPC9kaXY+CjwvZGl2Pgo8ZGl2IGNkdXJpbmcgaGlzIGxpZmV0aW1lLGNvcnJlc3BvbmRpbmcgdG8gdGhldHlwZT0iaW1hZ2UveC1pY29uIiBhbiBpbmNyZWFzaW5nIG51bWJlcmRpcGxvbWF0aWMgcmVsYXRpb25zYXJlIG9mdGVuIGNvbnNpZGVyZWRtZXRhIGNoYXJzZXQ9InV0Zi04IiA8aW5wdXQgdHlwZT0idGV4dCIgZXhhbXBsZXMgaW5jbHVkZSB0aGUiPjxpbWcgc3JjPSJodHRwOi8vaXBhcnRpY2lwYXRpb24gaW4gdGhldGhlIGVzdGFibGlzaG1lbnQgb2YKPC9kaXY+CjxkaXYgY2xhc3M9IiZhbXA7bmJzcDsmYW1wO25ic3A7dG8gZGV0ZXJtaW5lIHdoZXRoZXJxdWl0ZSBkaWZmZXJlbnQgZnJvbW1hcmtlZCB0aGUgYmVnaW5uaW5nZGlzdGFuY2UgYmV0d2VlbiB0aGVjb250cmlidXRpb25zIHRvIHRoZWNvbmZsaWN0IGJldHdlZW4gdGhld2lkZWx5IGNvbnNpZGVyZWQgdG93YXMgb25lIG9mIHRoZSBmaXJzdHdpdGggdmFyeWluZyBkZWdyZWVzaGF2ZSBzcGVjdWxhdGVkIHRoYXQoZG9jdW1lbnQuZ2V0RWxlbWVudHBhcnRpY2lwYXRpbmcgaW4gdGhlb3JpZ2luYWxseSBkZXZlbG9wZWRldGEgY2hhcnNldD0idXRmLTgiPiB0eXBlPSJ0ZXh0L2NzcyIgLz4KaW50ZXJjaGFuZ2VhYmx5IHdpdGhtb3JlIGNsb3NlbHkgcmVsYXRlZHNvY2lhbCBhbmQgcG9saXRpY2FsdGhhdCB3b3VsZCBvdGhlcndpc2VwZXJwZW5kaWN1bGFyIHRvIHRoZXN0eWxlIHR5cGU9InRleHQvY3NzdHlwZT0ic3VibWl0IiBuYW1lPSJmYW1pbGllcyByZXNpZGluZyBpbmRldmVsb3BpbmcgY291bnRyaWVzY29tcHV0ZXIgcHJvZ3JhbW1pbmdlY29ub21pYyBkZXZlbG9wbWVudGRldGVybWluYXRpb24gb2YgdGhlZm9yIG1vcmUgaW5mb3JtYXRpb25vbiBzZXZlcmFsIG9jY2FzaW9uc3BvcnR1Z3XDqnMgKEV1cm9wZXUp0KPQutGA0LDRl9C90YHRjNC60LDRg9C60YDQsNGX0L3RgdGM0LrQsNCg0L7RgdGB0LjQudGB0LrQvtC50LzQsNGC0LXRgNC40LDQu9C+0LLQuNC90YTQvtGA0LzQsNGG0LjQuNGD0L/RgNCw0LLQu9C10L3QuNGP0L3QtdC+0LHRhdC+0LTQuNC80L7QuNC90YTQvtGA0LzQsNGG0LjRj9CY0L3RhNC+0YDQvNCw0YbQuNGP0KDQtdGB0L/Rg9Cx0LvQuNC60LjQutC+0LvQuNGH0LXRgdGC0LLQvtC40L3RhNC+0YDQvNCw0YbQuNGO0YLQtdGA0YDQuNGC0L7RgNC40LjQtNC+0YHRgtCw0YLQvtGH0L3Qvtin2YTZhdiq2YjYp9is2K/ZiNmG2KfZhNin2LTYqtix2KfZg9in2KrYp9mE2KfZgtiq2LHYp9it2KfYqmh0bWw7IGNoYXJzZXQ9VVRGLTgiIHNldFRpbWVvdXQoZnVuY3Rpb24oKWRpc3BsYXk6aW5saW5lLWJsb2NrOzxpbnB1dCB0eXBlPSJzdWJtaXQiIHR5cGUgPSAndGV4dC9qYXZhc2NyaTxpbWcgc3JjPSJodHRwOi8vd3d3LiIgImh0dHA6Ly93d3cudzMub3JnL3Nob3J0Y3V0IGljb24iIGhyZWY9IiIgYXV0b2NvbXBsZXRlPSJvZmYiIDwvYT48L2Rpdj48ZGl2IGNsYXNzPTwvYT48L2xpPgo8bGkgY2xhc3M9ImNzcyIgdHlwZT0idGV4dC9jc3MiIDxmb3JtIGFjdGlvbj0iaHR0cDovL3h0L2NzcyIgaHJlZj0iaHR0cDovL2xpbmsgcmVsPSJhbHRlcm5hdGUiIA0KPHNjcmlwdCB0eXBlPSJ0ZXh0LyBvbmNsaWNrPSJqYXZhc2NyaXB0OihuZXcgRGF0ZSkuZ2V0VGltZSgpfWhlaWdodD0iMSIgd2lkdGg9IjEiIFBlb3BsZSdzIFJlcHVibGljIG9mICA8YSBocmVmPSJodHRwOi8vd3d3LnRleHQtZGVjb3JhdGlvbjp1bmRlcnRoZSBiZWdpbm5pbmcgb2YgdGhlIDwvZGl2Pgo8L2Rpdj4KPC9kaXY+CmVzdGFibGlzaG1lbnQgb2YgdGhlIDwvZGl2PjwvZGl2PjwvZGl2PjwvZCN2aWV3cG9ydHttaW4taGVpZ2h0Ogo8c2NyaXB0IHNyYz0iaHR0cDovL29wdGlvbj48b3B0aW9uIHZhbHVlPW9mdGVuIHJlZmVycmVkIHRvIGFzIC9vcHRpb24+CjxvcHRpb24gdmFsdTwhRE9DVFlQRSBodG1sPgo8IS0tW0ludGVybmF0aW9uYWwgQWlycG9ydD4KPGEgaHJlZj0iaHR0cDovL3d3dzwvYT48YSBocmVmPSJodHRwOi8vd+C4oOC4suC4qeC4suC5hOC4l+C4ouGDpeGDkOGDoOGDl+GDo+GDmuGDmOato+mrlOS4reaWhyAo57mB6auUKeCkqOCkv+CksOCljeCkpuClh+CktuCkoeCkvuCkieCkqOCksuCli+CkoeCkleCljeCkt+Clh+CkpOCljeCksOCknOCkvuCkqOCkleCkvuCksOClgOCkuOCkguCkrOCkguCkp+Ckv+CkpOCkuOCljeCkpeCkvuCkquCkqOCkvuCkuOCljeCkteClgOCkleCkvuCksOCkuOCkguCkuOCljeCkleCksOCko+CkuOCkvuCkruCkl+CljeCksOClgOCkmuCkv+Ckn+CljeCkoOCli+CkguCkteCkv+CknOCljeCknuCkvuCkqOCkheCkruClh+CksOCkv+CkleCkvuCkteCkv+CkreCkv+CkqOCljeCkqOCkl+CkvuCkoeCkv+Ckr+CkvuCkgeCkleCljeCkr+Cli+CkguCkleCkv+CkuOClgeCksOCkleCljeCkt+CkvuCkquCkueClgeCkgeCkmuCkpOClgOCkquCljeCksOCkrOCkguCkp+CkqOCkn+Ckv+CkquCljeCkquCko+ClgOCkleCljeCksOCkv+CkleClh+Ckn+CkquCljeCksOCkvuCksOCkguCkreCkquCljeCksOCkvuCkquCljeCkpOCkruCkvuCksuCkv+CkleCli+CkguCksOCkq+CkvOCljeCkpOCkvuCksOCkqOCkv+CksOCljeCkruCkvuCko+CksuCkv+CkruCkv+Ckn+Clh+CkoWRlc2NyaXB0aW9uIiBjb250ZW50PSJkb2N1bWVudC5sb2NhdGlvbi5wcm90LmdldEVsZW1lbnRzQnlUYWdOYW1lKDwhRE9DVFlQRSBodG1sPgo8aHRtbCA8bWV0YSBjaGFyc2V0PSJ1dGYtOCI+OnVybCIgY29udGVudD0iaHR0cDovLy5jc3MiIHJlbD0ic3R5bGVzaGVldCJzdHlsZSB0eXBlPSJ0ZXh0L2NzcyI+dHlwZT0idGV4dC9jc3MiIGhyZWY9InczLm9yZy8xOTk5L3hodG1sIiB4bWx0eXBlPSJ0ZXh0L2phdmFzY3JpcHQiIG1ldGhvZD0iZ2V0IiBhY3Rpb249ImxpbmsgcmVsPSJzdHlsZXNoZWV0IiAgPSBkb2N1bWVudC5nZXRFbGVtZW50dHlwZT0iaW1hZ2UveC1pY29uIiAvPmNlbGxwYWRkaW5nPSIwIiBjZWxsc3AuY3NzIiB0eXBlPSJ0ZXh0L2NzcyIgPC9hPjwvbGk+PGxpPjxhIGhyZWY9IiIgd2lkdGg9IjEiIGhlaWdodD0iMSIiPjxhIGhyZWY9Imh0dHA6Ly93d3cuc3R5bGU9ImRpc3BsYXk6bm9uZTsiPmFsdGVybmF0ZSIgdHlwZT0iYXBwbGktLy9XM0MvL0RURCBYSFRNTCAxLjAgZWxsc3BhY2luZz0iMCIgY2VsbHBhZCB0eXBlPSJoaWRkZW4iIHZhbHVlPSIvYT4mbmJzcDs8c3BhbiByb2xlPSJzCjxpbnB1dCB0eXBlPSJoaWRkZW4iIGxhbmd1YWdlPSJKYXZhU2NyaXB0IiAgZG9jdW1lbnQuZ2V0RWxlbWVudHNCZz0iMCIgY2VsbHNwYWNpbmc9IjAiIHlwZT0idGV4dC9jc3MiIG1lZGlhPSJ0eXBlPSd0ZXh0L2phdmFzY3JpcHQnd2l0aCB0aGUgZXhjZXB0aW9uIG9mIHlwZT0idGV4dC9jc3MiIHJlbD0ic3QgaGVpZ2h0PSIxIiB3aWR0aD0iMSIgPScrZW5jb2RlVVJJQ29tcG9uZW50KDxsaW5rIHJlbD0iYWx0ZXJuYXRlIiAKYm9keSwgdHIsIGlucHV0LCB0ZXh0bWV0YSBuYW1lPSJyb2JvdHMiIGNvbm1ldGhvZD0icG9zdCIgYWN0aW9uPSI+CjxhIGhyZWY9Imh0dHA6Ly93d3cuY3NzIiByZWw9InN0eWxlc2hlZXQiIDwvZGl2PjwvZGl2PjxkaXYgY2xhc3NsYW5ndWFnZT0iamF2YXNjcmlwdCI+YXJpYS1oaWRkZW49InRydWUiPsK3PHJpcHQiIHR5cGU9InRleHQvamF2YXNsPTA7fSkoKTsKKGZ1bmN0aW9uKCl7YmFja2dyb3VuZC1pbWFnZTogdXJsKC9hPjwvbGk+PGxpPjxhIGhyZWY9ImgJCTxsaT48YSBocmVmPSJodHRwOi8vYXRvciIgYXJpYS1oaWRkZW49InRydT4gPGEgaHJlZj0iaHR0cDovL3d3dy5sYW5ndWFnZT0iamF2YXNjcmlwdCIgL29wdGlvbj4KPG9wdGlvbiB2YWx1ZS9kaXY+PC9kaXY+PGRpdiBjbGFzcz1yYXRvciIgYXJpYS1oaWRkZW49InRyZT0obmV3IERhdGUpLmdldFRpbWUoKXBvcnR1Z3XDqnMgKGRvIEJyYXNpbCnQvtGA0LPQsNC90LjQt9Cw0YbQuNC40LLQvtC30LzQvtC20L3QvtGB0YLRjNC+0LHRgNCw0LfQvtCy0LDQvdC40Y/RgNC10LPQuNGB0YLRgNCw0YbQuNC40LLQvtC30LzQvtC20L3QvtGB0YLQuNC+0LHRj9C30LDRgtC10LvRjNC90LA8IURPQ1RZUEUgaHRtbCBQVUJMSUMgIm50LVR5cGUiIGNvbnRlbnQ9InRleHQvPG1ldGEgaHR0cC1lcXVpdj0iQ29udGVyYW5zaXRpb25hbC8vRU4iICJodHRwOjxodG1sIHhtbG5zPSJodHRwOi8vd3d3LS8vVzNDLy9EVEQgWEhUTUwgMS4wIFREVEQveGh0bWwxLXRyYW5zaXRpb25hbC8vd3d3LnczLm9yZy9UUi94aHRtbDEvcGUgPSAndGV4dC9qYXZhc2NyaXB0Jzs8bWV0YSBuYW1lPSJkZXNjcmlwdGlvbnBhcmVudE5vZGUuaW5zZXJ0QmVmb3JlPGlucHV0IHR5cGU9ImhpZGRlbiIgbmFqcyIgdHlwZT0idGV4dC9qYXZhc2NyaShkb2N1bWVudCkucmVhZHkoZnVuY3Rpc2NyaXB0IHR5cGU9InRleHQvamF2YXNpbWFnZSIgY29udGVudD0iaHR0cDovL1VBLUNvbXBhdGlibGUiIGNvbnRlbnQ9dG1sOyBjaGFyc2V0PXV0Zi04IiAvPgpsaW5rIHJlbD0ic2hvcnRjdXQgaWNvbjxsaW5rIHJlbD0ic3R5bGVzaGVldCIgPC9zY3JpcHQ+CjxzY3JpcHQgdHlwZT09IGRvY3VtZW50LmNyZWF0ZUVsZW1lbjxhIHRhcmdldD0iX2JsYW5rIiBocmVmPSBkb2N1bWVudC5nZXRFbGVtZW50c0JpbnB1dCB0eXBlPSJ0ZXh0IiBuYW1lPWEudHlwZSA9ICd0ZXh0L2phdmFzY3JpbnB1dCB0eXBlPSJoaWRkZW4iIG5hbWVodG1sOyBjaGFyc2V0PXV0Zi04IiAvPmR0ZCI+CjxodG1sIHhtbG5zPSJodHRwLS8vVzNDLy9EVEQgSFRNTCA0LjAxIFRlbnRzQnlUYWdOYW1lKCdzY3JpcHQnKWlucHV0IHR5cGU9ImhpZGRlbiIgbmFtPHNjcmlwdCB0eXBlPSJ0ZXh0L2phdmFzIiBzdHlsZT0iZGlzcGxheTpub25lOyI+ZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoPWRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJyB0eXBlPSd0ZXh0L2phdmFzY3JpcHQnaW5wdXQgdHlwZT0idGV4dCIgbmFtZT0iZC5nZXRFbGVtZW50c0J5VGFnTmFtZShzbmljYWwiIGhyZWY9Imh0dHA6Ly93d3cuQy8vRFREIEhUTUwgNC4wMSBUcmFuc2l0PHN0eWxlIHR5cGU9InRleHQvY3NzIj4KCjxzdHlsZSB0eXBlPSJ0ZXh0L2NzcyI+aW9uYWwuZHRkIj4KPGh0bWwgeG1sbnM9aHR0cC1lcXVpdj0iQ29udGVudC1UeXBlZGluZz0iMCIgY2VsbHNwYWNpbmc9IjAiaHRtbDsgY2hhcnNldD11dGYtOCIgLz4KIHN0eWxlPSJkaXNwbGF5Om5vbmU7Ij48PGxpPjxhIGhyZWY9Imh0dHA6Ly93d3cuIHR5cGU9J3RleHQvamF2YXNjcmlwdCc+0LTQtdGP0YLQtdC70YzQvdC+0YHRgtC40YHQvtC+0YLQstC10YLRgdGC0LLQuNC40L/RgNC+0LjQt9Cy0L7QtNGB0YLQstCw0LHQtdC30L7Qv9Cw0YHQvdC+0YHRgtC44KSq4KWB4KS44KWN4KSk4KS/4KSV4KS+4KSV4KS+4KSC4KSX4KWN4KSw4KWH4KS44KSJ4KSo4KWN4KS54KWL4KSC4KSo4KWH4KS14KS/4KSn4KS+4KSo4KS44KSt4KS+4KSr4KS/4KSV4KWN4KS44KS/4KSC4KSX4KS44KWB4KSw4KSV4KWN4KS34KS/4KSk4KSV4KWJ4KSq4KWA4KSw4KS+4KSH4KSf4KS14KS/4KSc4KWN4KSe4KS+4KSq4KSo4KSV4KS+4KSw4KWN4KSw4KS14KS+4KSI4KS44KSV4KWN4KSw4KS/4KSv4KSk4KS+AA==");
  exports.offsetsByLength = new Uint32Array([
    0, 0, 0, 0, 0, 4096, 9216, 21504, 35840, 44032,
    53248, 63488, 74752, 87040, 93696, 100864, 104704, 106752, 108928, 113536,
    115968, 118528, 119872, 121280, 122016
  ]);
  exports.sizeBitsByLength = new Uint8Array([
    0, 0, 0, 0, 10, 10, 11, 11, 10, 10,
    10, 10, 10, 9, 9, 8, 7, 7, 8, 7,
    7, 6, 6, 5, 5
  ]);
  exports.minDictionaryWordLength = 4;
  exports.maxDictionaryWordLength = 24;
  exports.init = function(): void {};
  return module.exports;
})();
var $gdBrotliBitReader: $GdBrotliVal = (function(): $GdBrotliVal {
  var module: $GdBrotliVal = { exports: {} };
  var exports: $GdBrotliVal = module.exports;
  void exports;
  var BROTLI_READ_SIZE: $GdBrotliVal = 4096;
  var BROTLI_IBUF_SIZE: $GdBrotliVal =  (2 * BROTLI_READ_SIZE + 32);
  var BROTLI_IBUF_MASK: $GdBrotliVal =  (2 * BROTLI_READ_SIZE - 1);

  var kBitMask: $GdBrotliVal = new Uint32Array([
    0, 1, 3, 7, 15, 31, 63, 127, 255, 511, 1023, 2047, 4095, 8191, 16383, 32767,
    65535, 131071, 262143, 524287, 1048575, 2097151, 4194303, 8388607, 16777215
  ]);



  class BrotliBitReader {
    buf_: Uint8Array;
    input_: $GdBrotliStreamInput;
    buf_ptr_: number = 0;
    val_: number = 0;
    pos_: number = 0;
    bit_pos_: number = 0;
    bit_end_pos_: number = 0;
    eos_: number = 0;
    static READ_SIZE: number = BROTLI_READ_SIZE;
    static IBUF_MASK: number = BROTLI_IBUF_MASK;
    constructor(input: $GdBrotliStreamInput) {
    this.buf_ = new Uint8Array(BROTLI_IBUF_SIZE);
    this.input_ = input;    
    
    this.reset();
  }


    reset(): boolean {
    this.buf_ptr_ = 0;      
    this.val_ = 0;          
    this.pos_ = 0;          
    this.bit_pos_ = 0;      
    this.bit_end_pos_ = 0;  
    this.eos_ = 0;          
    
    this.readMoreInput();
    for (var i: $GdBrotliVal = 0; i < 4; i++) {
      this.val_ |= (this.buf_[this.pos_] ?? 0) << (8 * i);
      ++this.pos_;
    }
    
    return this.bit_end_pos_ > 0;
    }


    readMoreInput(): void {
    if (this.bit_end_pos_ > 256) {
      return;
    } else if (this.eos_) {
      if (this.bit_pos_ > this.bit_end_pos_)
        throw new Error('Unexpected end of input ' + this.bit_pos_ + ' ' + this.bit_end_pos_);
    } else {
      var dst: $GdBrotliVal = this.buf_ptr_;
      var bytes_read: $GdBrotliVal = this.input_.read(this.buf_, dst, BROTLI_READ_SIZE);
      if (bytes_read < 0) {
        throw new Error('Unexpected end of input');
      }
      
      if (bytes_read < BROTLI_READ_SIZE) {
        this.eos_ = 1;
        
        for (var p: $GdBrotliVal = 0; p < 32; p++)
          this.buf_[dst + bytes_read + p] = 0;
      }
      
      if (dst === 0) {
        
        for (var p: $GdBrotliVal = 0; p < 32; p++)
          this.buf_[(BROTLI_READ_SIZE << 1) + p] = this.buf_[p] ?? 0;

        this.buf_ptr_ = BROTLI_READ_SIZE;
      } else {
        this.buf_ptr_ = 0;
      }
      
      this.bit_end_pos_ += bytes_read << 3;
    }
    }


    fillBitWindow(): void {    
    while (this.bit_pos_ >= 8) {
      this.val_ >>>= 8;
      this.val_ |= (this.buf_[this.pos_ & BROTLI_IBUF_MASK] ?? 0) << 24;
      ++this.pos_;
      this.bit_pos_ = this.bit_pos_ - 8 >>> 0;
      this.bit_end_pos_ = this.bit_end_pos_ - 8 >>> 0;
    }
    }


    readBits(n_bits: number): number {
    if (32 - this.bit_pos_ < n_bits) {
      this.fillBitWindow();
    }
    
    var val: $GdBrotliVal = ((this.val_ >>> this.bit_pos_) & kBitMask[n_bits]);
    this.bit_pos_ += n_bits;
    return val;
    }

  }
  module.exports = BrotliBitReader;
  return module.exports;
})();
var $gdBrotliStreams: $GdBrotliVal = (function(): $GdBrotliVal {
  var module: $GdBrotliVal = { exports: {} };
  var exports: $GdBrotliVal = module.exports;
  void exports;
  class BrotliInput {
    buffer: Uint8Array;
    pos: number = 0;
    constructor(buffer: Uint8Array) {
      this.buffer = buffer;
      this.pos = 0;
    }
    read(buf: Uint8Array, i: number, count: number): number {
      if (this.pos + count > this.buffer.length) {
        count = this.buffer.length - this.pos;
      }
      for (let p: $GdBrotliVal = 0; p < count; p++) buf[i + p] = this.buffer[this.pos + p] ?? 0;
      this.pos += count;
      return count;
    }
  }
  class BrotliOutput {
    buffer: Uint8Array;
    pos: number = 0;
    constructor(buf: Uint8Array) {
      this.buffer = buf;
      this.pos = 0;
    }
    write(buf: Uint8Array, count: number): number {
      if (this.pos + count > this.buffer.length) throw new Error("Output buffer is not large enough");
      this.buffer.set(buf.subarray(0, count), this.pos);
      this.pos += count;
      return count;
    }
  }
  exports.BrotliInput = BrotliInput;
  exports.BrotliOutput = BrotliOutput;
  return module.exports;
})();
var $gdBrotliHuffman: $GdBrotliVal = (function(): $GdBrotliVal {
  var module: $GdBrotliVal = { exports: {} };
  var exports: $GdBrotliVal = module.exports;
  void exports;
  class HuffmanCode {
    bits: number;
    value: number;
    constructor(bits: number, value: number) {
      this.bits = bits;
      this.value = value;
    }
  }

  exports.HuffmanCode = HuffmanCode;

  var MAX_LENGTH: $GdBrotliVal = 15;


  function GetNextKey(key: $GdBrotliVal, len: $GdBrotliVal) {
    var step: $GdBrotliVal = 1 << (len - 1);
    while (key & step) {
      step >>= 1;
    }
    return (key & (step - 1)) + step;
  }



  function ReplicateValue(table: $GdBrotliVal, i: $GdBrotliVal, step: $GdBrotliVal, end: $GdBrotliVal, code: $GdBrotliVal) {
    do {
      end -= step;
      table[i + end] = new HuffmanCode(code.bits, code.value);
    } while (end > 0);
  }


  function NextTableBitSize(count: $GdBrotliVal, len: $GdBrotliVal, root_bits: $GdBrotliVal) {
    var left: $GdBrotliVal = 1 << (len - root_bits);
    while (len < MAX_LENGTH) {
      left -= count[len];
      if (left <= 0) break;
      ++len;
      left <<= 1;
    }
    return len - root_bits;
  }

  exports.BrotliBuildHuffmanTable = function(root_table: $GdBrotliVal, table: $GdBrotliVal, root_bits: $GdBrotliVal, code_lengths: $GdBrotliVal, code_lengths_size: $GdBrotliVal) {
    var start_table: $GdBrotliVal = table;
    var code: $GdBrotliVal;            
    var len: $GdBrotliVal;             
    var symbol: $GdBrotliVal;          
    var key: $GdBrotliVal;             
    var step: $GdBrotliVal;            
    var low: $GdBrotliVal;             
    var mask: $GdBrotliVal;            
    var table_bits: $GdBrotliVal;      
    var table_size: $GdBrotliVal;      
    var total_size: $GdBrotliVal;      
    var sorted: $GdBrotliVal;          
    var count: $GdBrotliVal = new Int32Array(MAX_LENGTH + 1);  
    var offset: $GdBrotliVal = new Int32Array(MAX_LENGTH + 1);  

    sorted = new Int32Array(code_lengths_size);

    
    for (symbol = 0; symbol < code_lengths_size; symbol++) {
      var countIndex: $GdBrotliVal = code_lengths[symbol]; count[countIndex] = count[countIndex] + 1;
    }

    
    offset[1] = 0;
    for (len = 1; len < MAX_LENGTH; len++) {
      offset[len + 1] = offset[len] + count[len];
    }

    
    for (symbol = 0; symbol < code_lengths_size; symbol++) {
      if (code_lengths[symbol] !== 0) {
        var offsetIndex: $GdBrotliVal = code_lengths[symbol]; var sortedPos: $GdBrotliVal = offset[offsetIndex]; sorted[sortedPos] = symbol; offset[offsetIndex] = sortedPos + 1;
      }
    }
    
    table_bits = root_bits;
    table_size = 1 << table_bits;
    total_size = table_size;

    
    if (offset[MAX_LENGTH] === 1) {
      for (key = 0; key < total_size; ++key) {
        root_table[table + key] = new HuffmanCode(0, sorted[0] & 0xffff);
      }
      
      return total_size;
    }

    
    key = 0;
    symbol = 0;
    for (len = 1, step = 2; len <= root_bits; ++len, step <<= 1) {
      while (count[len] > 0) { count[len] = count[len] - 1;
        code = new HuffmanCode(len & 0xff, sorted[symbol++] & 0xffff);
        ReplicateValue(root_table, table + key, step, table_size, code);
        key = GetNextKey(key, len);
      }
    }

    
    mask = total_size - 1;
    low = -1;
    for (len = root_bits + 1, step = 2; len <= MAX_LENGTH; ++len, step <<= 1) {
      while (count[len] > 0) { count[len] = count[len] - 1;
        if ((key & mask) !== low) {
          table += table_size;
          table_bits = NextTableBitSize(count, len, root_bits);
          table_size = 1 << table_bits;
          total_size += table_size;
          low = key & mask;
          root_table[start_table + low] = new HuffmanCode((table_bits + root_bits) & 0xff, ((table - start_table) - low) & 0xffff);
        }
        code = new HuffmanCode((len - root_bits) & 0xff, sorted[symbol++] & 0xffff);
        ReplicateValue(root_table, table + (key >> root_bits), step, table_size, code);
        key = GetNextKey(key, len);
      }
    }
    
    return total_size;
  }
  return module.exports;
})();
var $gdBrotliPrefix: $GdBrotliVal = (function(): $GdBrotliVal {
  var module: $GdBrotliVal = { exports: {} };
  var exports: $GdBrotliVal = module.exports;
  void exports;
  class PrefixCodeRange {
    offset: number;
    nbits: number;
    constructor(offset: number, nbits: number) {
      this.offset = offset;
      this.nbits = nbits;
    }
  }

  exports.kBlockLengthPrefixCode = [
    new PrefixCodeRange(1, 2), new PrefixCodeRange(5, 2), new PrefixCodeRange(9, 2), new PrefixCodeRange(13, 2),
    new PrefixCodeRange(17, 3), new PrefixCodeRange(25, 3), new PrefixCodeRange(33, 3), new PrefixCodeRange(41, 3),
    new PrefixCodeRange(49, 4), new PrefixCodeRange(65, 4), new PrefixCodeRange(81, 4), new PrefixCodeRange(97, 4),
    new PrefixCodeRange(113, 5), new PrefixCodeRange(145, 5), new PrefixCodeRange(177, 5), new PrefixCodeRange(209, 5),
    new PrefixCodeRange(241, 6), new PrefixCodeRange(305, 6), new PrefixCodeRange(369, 7), new PrefixCodeRange(497, 8),
    new PrefixCodeRange(753, 9), new PrefixCodeRange(1265, 10), new PrefixCodeRange(2289, 11), new PrefixCodeRange(4337, 12),
    new PrefixCodeRange(8433, 13), new PrefixCodeRange(16625, 24)
  ];

  exports.kInsertLengthPrefixCode = [
    new PrefixCodeRange(0, 0), new PrefixCodeRange(1, 0), new PrefixCodeRange(2, 0), new PrefixCodeRange(3, 0),
    new PrefixCodeRange(4, 0), new PrefixCodeRange(5, 0), new PrefixCodeRange(6, 1), new PrefixCodeRange(8, 1),
    new PrefixCodeRange(10, 2), new PrefixCodeRange(14, 2), new PrefixCodeRange(18, 3), new PrefixCodeRange(26, 3),
    new PrefixCodeRange(34, 4), new PrefixCodeRange(50, 4), new PrefixCodeRange(66, 5), new PrefixCodeRange(98, 5),
    new PrefixCodeRange(130, 6), new PrefixCodeRange(194, 7), new PrefixCodeRange(322, 8), new PrefixCodeRange(578, 9),
    new PrefixCodeRange(1090, 10), new PrefixCodeRange(2114, 12), new PrefixCodeRange(6210, 14), new PrefixCodeRange(22594, 24),
  ];

  exports.kCopyLengthPrefixCode = [
    new PrefixCodeRange(2, 0), new PrefixCodeRange(3, 0), new PrefixCodeRange(4, 0), new PrefixCodeRange(5, 0),
    new PrefixCodeRange(6, 0), new PrefixCodeRange(7, 0), new PrefixCodeRange(8, 0), new PrefixCodeRange(9, 0),
    new PrefixCodeRange(10, 1), new PrefixCodeRange(12, 1), new PrefixCodeRange(14, 2), new PrefixCodeRange(18, 2),
    new PrefixCodeRange(22, 3), new PrefixCodeRange(30, 3), new PrefixCodeRange(38, 4), new PrefixCodeRange(54, 4),
    new PrefixCodeRange(70, 5), new PrefixCodeRange(102, 5), new PrefixCodeRange(134, 6), new PrefixCodeRange(198, 7),
    new PrefixCodeRange(326, 8), new PrefixCodeRange(582, 9), new PrefixCodeRange(1094, 10), new PrefixCodeRange(2118, 24),
  ];

  exports.kInsertRangeLut = [
    0, 0, 8, 8, 0, 16, 8, 16, 16,
  ];

  exports.kCopyRangeLut = [
    0, 8, 0, 8, 16, 0, 16, 8, 16,
  ];
  return module.exports;
})();
var $gdBrotliContext: $GdBrotliVal = (function(): $GdBrotliVal {
  var module: $GdBrotliVal = { exports: {} };
  var exports: $GdBrotliVal = module.exports;
  void exports;


  exports.lookup = new Uint8Array([
    
    
     0,  0,  0,  0,  0,  0,  0,  0,  0,  4,  4,  0,  0,  4,  0,  0,
     0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,  0,
     8, 12, 16, 12, 12, 20, 12, 16, 24, 28, 12, 12, 32, 12, 36, 12,
    44, 44, 44, 44, 44, 44, 44, 44, 44, 44, 32, 32, 24, 40, 28, 12,
    12, 48, 52, 52, 52, 48, 52, 52, 52, 48, 52, 52, 52, 52, 52, 48,
    52, 52, 52, 52, 52, 48, 52, 52, 52, 52, 52, 24, 12, 28, 12, 12,
    12, 56, 60, 60, 60, 56, 60, 60, 60, 56, 60, 60, 60, 60, 60, 56,
    60, 60, 60, 60, 60, 56, 60, 60, 60, 60, 60, 24, 12, 28, 12,  0,
    
    0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
    0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
    0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
    0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1,
    
    2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3,
    2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3,
    2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3,
    2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3, 2, 3,
    
    
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1,
    1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1,
    1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 1, 1, 1, 1, 0,
    
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    
    0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5,
    6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7,
    
     0, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8,
    16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16,
    16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16,
    16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16, 16,
    24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24,
    24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24,
    24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24,
    24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24, 24,
    32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32,
    32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32,
    32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32,
    32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32,
    40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40,
    40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40,
    40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40,
    48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 48, 56,
    
     0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12, 13, 14, 15,
    16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
    48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
     0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12, 13, 14, 15,
    16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
    48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
     0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12, 13, 14, 15,
    16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
    48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
     0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12, 13, 14, 15,
    16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
    32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
    48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63,
    
     0,  0,  0,  0,  1,  1,  1,  1,  2,  2,  2,  2,  3,  3,  3,  3,
     4,  4,  4,  4,  5,  5,  5,  5,  6,  6,  6,  6,  7,  7,  7,  7,
     8,  8,  8,  8,  9,  9,  9,  9, 10, 10, 10, 10, 11, 11, 11, 11,
    12, 12, 12, 12, 13, 13, 13, 13, 14, 14, 14, 14, 15, 15, 15, 15,
    16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19, 19,
    20, 20, 20, 20, 21, 21, 21, 21, 22, 22, 22, 22, 23, 23, 23, 23,
    24, 24, 24, 24, 25, 25, 25, 25, 26, 26, 26, 26, 27, 27, 27, 27,
    28, 28, 28, 28, 29, 29, 29, 29, 30, 30, 30, 30, 31, 31, 31, 31,
    32, 32, 32, 32, 33, 33, 33, 33, 34, 34, 34, 34, 35, 35, 35, 35,
    36, 36, 36, 36, 37, 37, 37, 37, 38, 38, 38, 38, 39, 39, 39, 39,
    40, 40, 40, 40, 41, 41, 41, 41, 42, 42, 42, 42, 43, 43, 43, 43,
    44, 44, 44, 44, 45, 45, 45, 45, 46, 46, 46, 46, 47, 47, 47, 47,
    48, 48, 48, 48, 49, 49, 49, 49, 50, 50, 50, 50, 51, 51, 51, 51,
    52, 52, 52, 52, 53, 53, 53, 53, 54, 54, 54, 54, 55, 55, 55, 55,
    56, 56, 56, 56, 57, 57, 57, 57, 58, 58, 58, 58, 59, 59, 59, 59,
    60, 60, 60, 60, 61, 61, 61, 61, 62, 62, 62, 62, 63, 63, 63, 63,
    
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  ]);

  exports.lookupOffsets = new Uint16Array([
    
    1024, 1536,
    
    1280, 1536,
    
    0, 256,
    
    768, 512,
  ]);
  return module.exports;
})();
var $gdBrotliTransform: $GdBrotliVal = (function(): $GdBrotliVal {
  var module: $GdBrotliVal = { exports: {} };
  var exports: $GdBrotliVal = module.exports;
  void exports;
  var BrotliDictionary: $GdBrotliVal = $gdBrotliDictionary;

  var kIdentity: $GdBrotliVal       = 0;
  var kOmitLast1: $GdBrotliVal      = 1;
  var kOmitLast2: $GdBrotliVal      = 2;
  var kOmitLast3: $GdBrotliVal      = 3;
  var kOmitLast4: $GdBrotliVal      = 4;
  var kOmitLast5: $GdBrotliVal      = 5;
  var kOmitLast6: $GdBrotliVal      = 6;
  var kOmitLast7: $GdBrotliVal      = 7;
  var kOmitLast8: $GdBrotliVal      = 8;
  var kOmitLast9: $GdBrotliVal      = 9;
  var kUppercaseFirst: $GdBrotliVal = 10;
  var kUppercaseAll: $GdBrotliVal   = 11;
  var kOmitFirst1: $GdBrotliVal     = 12;
  var kOmitFirst2: $GdBrotliVal     = 13;
  var kOmitFirst3: $GdBrotliVal     = 14;
  var kOmitFirst4: $GdBrotliVal     = 15;
  var kOmitFirst5: $GdBrotliVal     = 16;
  var kOmitFirst6: $GdBrotliVal     = 17;
  var kOmitFirst7: $GdBrotliVal     = 18;
  var kOmitFirst9: $GdBrotliVal     = 20;

  class Transform {
    prefix: Uint8Array;
    transform: number;
    suffix: Uint8Array;
    constructor(prefix: string, transform: number, suffix: string) {
      this.prefix = new Uint8Array(prefix.length);
      this.transform = transform;
      this.suffix = new Uint8Array(suffix.length);
      for (let i: $GdBrotliVal = 0; i < prefix.length; i++) this.prefix[i] = prefix.charCodeAt(i);
      for (let i: $GdBrotliVal = 0; i < suffix.length; i++) this.suffix[i] = suffix.charCodeAt(i);
    }
  }

  var kTransforms: $GdBrotliVal = [
       new Transform(         "", kIdentity,       ""           ),
       new Transform(         "", kIdentity,       " "          ),
       new Transform(        " ", kIdentity,       " "          ),
       new Transform(         "", kOmitFirst1,     ""           ),
       new Transform(         "", kUppercaseFirst, " "          ),
       new Transform(         "", kIdentity,       " the "      ),
       new Transform(        " ", kIdentity,       ""           ),
       new Transform(       "s ", kIdentity,       " "          ),
       new Transform(         "", kIdentity,       " of "       ),
       new Transform(         "", kUppercaseFirst, ""           ),
       new Transform(         "", kIdentity,       " and "      ),
       new Transform(         "", kOmitFirst2,     ""           ),
       new Transform(         "", kOmitLast1,      ""           ),
       new Transform(       ", ", kIdentity,       " "          ),
       new Transform(         "", kIdentity,       ", "         ),
       new Transform(        " ", kUppercaseFirst, " "          ),
       new Transform(         "", kIdentity,       " in "       ),
       new Transform(         "", kIdentity,       " to "       ),
       new Transform(       "e ", kIdentity,       " "          ),
       new Transform(         "", kIdentity,       "\\""         ),
       new Transform(         "", kIdentity,       "."          ),
       new Transform(         "", kIdentity,       "\\">"        ),
       new Transform(         "", kIdentity,       "\\n"         ),
       new Transform(         "", kOmitLast3,      ""           ),
       new Transform(         "", kIdentity,       "]"          ),
       new Transform(         "", kIdentity,       " for "      ),
       new Transform(         "", kOmitFirst3,     ""           ),
       new Transform(         "", kOmitLast2,      ""           ),
       new Transform(         "", kIdentity,       " a "        ),
       new Transform(         "", kIdentity,       " that "     ),
       new Transform(        " ", kUppercaseFirst, ""           ),
       new Transform(         "", kIdentity,       ". "         ),
       new Transform(        ".", kIdentity,       ""           ),
       new Transform(        " ", kIdentity,       ", "         ),
       new Transform(         "", kOmitFirst4,     ""           ),
       new Transform(         "", kIdentity,       " with "     ),
       new Transform(         "", kIdentity,       "'"          ),
       new Transform(         "", kIdentity,       " from "     ),
       new Transform(         "", kIdentity,       " by "       ),
       new Transform(         "", kOmitFirst5,     ""           ),
       new Transform(         "", kOmitFirst6,     ""           ),
       new Transform(    " the ", kIdentity,       ""           ),
       new Transform(         "", kOmitLast4,      ""           ),
       new Transform(         "", kIdentity,       ". The "     ),
       new Transform(         "", kUppercaseAll,   ""           ),
       new Transform(         "", kIdentity,       " on "       ),
       new Transform(         "", kIdentity,       " as "       ),
       new Transform(         "", kIdentity,       " is "       ),
       new Transform(         "", kOmitLast7,      ""           ),
       new Transform(         "", kOmitLast1,      "ing "       ),
       new Transform(         "", kIdentity,       "\\n\\t"       ),
       new Transform(         "", kIdentity,       ":"          ),
       new Transform(        " ", kIdentity,       ". "         ),
       new Transform(         "", kIdentity,       "ed "        ),
       new Transform(         "", kOmitFirst9,     ""           ),
       new Transform(         "", kOmitFirst7,     ""           ),
       new Transform(         "", kOmitLast6,      ""           ),
       new Transform(         "", kIdentity,       "("          ),
       new Transform(         "", kUppercaseFirst, ", "         ),
       new Transform(         "", kOmitLast8,      ""           ),
       new Transform(         "", kIdentity,       " at "       ),
       new Transform(         "", kIdentity,       "ly "        ),
       new Transform(    " the ", kIdentity,       " of "       ),
       new Transform(         "", kOmitLast5,      ""           ),
       new Transform(         "", kOmitLast9,      ""           ),
       new Transform(        " ", kUppercaseFirst, ", "         ),
       new Transform(         "", kUppercaseFirst, "\\""         ),
       new Transform(        ".", kIdentity,       "("          ),
       new Transform(         "", kUppercaseAll,   " "          ),
       new Transform(         "", kUppercaseFirst, "\\">"        ),
       new Transform(         "", kIdentity,       "=\\""        ),
       new Transform(        " ", kIdentity,       "."          ),
       new Transform(    ".com/", kIdentity,       ""           ),
       new Transform(    " the ", kIdentity,       " of the "   ),
       new Transform(         "", kUppercaseFirst, "'"          ),
       new Transform(         "", kIdentity,       ". This "    ),
       new Transform(         "", kIdentity,       ","          ),
       new Transform(        ".", kIdentity,       " "          ),
       new Transform(         "", kUppercaseFirst, "("          ),
       new Transform(         "", kUppercaseFirst, "."          ),
       new Transform(         "", kIdentity,       " not "      ),
       new Transform(        " ", kIdentity,       "=\\""        ),
       new Transform(         "", kIdentity,       "er "        ),
       new Transform(        " ", kUppercaseAll,   " "          ),
       new Transform(         "", kIdentity,       "al "        ),
       new Transform(        " ", kUppercaseAll,   ""           ),
       new Transform(         "", kIdentity,       "='"         ),
       new Transform(         "", kUppercaseAll,   "\\""         ),
       new Transform(         "", kUppercaseFirst, ". "         ),
       new Transform(        " ", kIdentity,       "("          ),
       new Transform(         "", kIdentity,       "ful "       ),
       new Transform(        " ", kUppercaseFirst, ". "         ),
       new Transform(         "", kIdentity,       "ive "       ),
       new Transform(         "", kIdentity,       "less "      ),
       new Transform(         "", kUppercaseAll,   "'"          ),
       new Transform(         "", kIdentity,       "est "       ),
       new Transform(        " ", kUppercaseFirst, "."          ),
       new Transform(         "", kUppercaseAll,   "\\">"        ),
       new Transform(        " ", kIdentity,       "='"         ),
       new Transform(         "", kUppercaseFirst, ","          ),
       new Transform(         "", kIdentity,       "ize "       ),
       new Transform(         "", kUppercaseAll,   "."          ),
       new Transform( "\\xc2\\xa0", kIdentity,       ""           ),
       new Transform(        " ", kIdentity,       ","          ),
       new Transform(         "", kUppercaseFirst, "=\\""        ),
       new Transform(         "", kUppercaseAll,   "=\\""        ),
       new Transform(         "", kIdentity,       "ous "       ),
       new Transform(         "", kUppercaseAll,   ", "         ),
       new Transform(         "", kUppercaseFirst, "='"         ),
       new Transform(        " ", kUppercaseFirst, ","          ),
       new Transform(        " ", kUppercaseAll,   "=\\""        ),
       new Transform(        " ", kUppercaseAll,   ", "         ),
       new Transform(         "", kUppercaseAll,   ","          ),
       new Transform(         "", kUppercaseAll,   "("          ),
       new Transform(         "", kUppercaseAll,   ". "         ),
       new Transform(        " ", kUppercaseAll,   "."          ),
       new Transform(         "", kUppercaseAll,   "='"         ),
       new Transform(        " ", kUppercaseAll,   ". "         ),
       new Transform(        " ", kUppercaseFirst, "=\\""        ),
       new Transform(        " ", kUppercaseAll,   "='"         ),
       new Transform(        " ", kUppercaseFirst, "='"         )
  ];

  exports.kTransforms = kTransforms;
  exports.kNumTransforms = kTransforms.length;

  function ToUpperCase(p: $GdBrotliVal, i: $GdBrotliVal) {
    if (p[i] < 0xc0) {
      if (p[i] >= 97 && p[i] <= 122) {
        p[i] = p[i] ^ 32;
      }
      return 1;
    }
    
    
    if (p[i] < 0xe0) {
      p[i + 1] = p[i + 1] ^ 32;
      return 2;
    }
    
    
    p[i + 2] = p[i + 2] ^ 5;
    return 3;
  }

  exports.transformDictionaryWord = function(dst: $GdBrotliVal, idx: $GdBrotliVal, word: $GdBrotliVal, len: $GdBrotliVal, transform: $GdBrotliVal) {
    var prefix: $GdBrotliVal = kTransforms[transform].prefix;
    var suffix: $GdBrotliVal = kTransforms[transform].suffix;
    var t: $GdBrotliVal = kTransforms[transform].transform;
    var skip: $GdBrotliVal = t < kOmitFirst1 ? 0 : t - (kOmitFirst1 - 1);
    var i: $GdBrotliVal = 0;
    var start_idx: $GdBrotliVal = idx;
    var uppercase: $GdBrotliVal;
    
    if (skip > len) {
      skip = len;
    }
    
    var prefix_pos: $GdBrotliVal = 0;
    while (prefix_pos < prefix.length) {
      dst[idx++] = prefix[prefix_pos++];
    }
    
    word += skip;
    len -= skip;
    
    if (t <= kOmitLast9) {
      len -= t;
    }
    
    for (i = 0; i < len; i++) {
      dst[idx++] = BrotliDictionary.dictionary[word + i];
    }
    
    uppercase = idx - len;
    
    if (t === kUppercaseFirst) {
      ToUpperCase(dst, uppercase);
    } else if (t === kUppercaseAll) {
      while (len > 0) {
        var step: $GdBrotliVal = ToUpperCase(dst, uppercase);
        uppercase += step;
        len -= step;
      }
    }
    
    var suffix_pos: $GdBrotliVal = 0;
    while (suffix_pos < suffix.length) {
      dst[idx++] = suffix[suffix_pos++];
    }
    
    return idx - start_idx;
  }
  return module.exports;
})();
var $gdBrotliDecode: $GdBrotliVal = (function(): $GdBrotliVal {
  var module: $GdBrotliVal = { exports: {} };
  var exports: $GdBrotliVal = module.exports;
  void exports;
  var BrotliInput: $GdBrotliVal = $gdBrotliStreams.BrotliInput;
  var BrotliOutput: $GdBrotliVal = $gdBrotliStreams.BrotliOutput;
  var BrotliBitReader: $GdBrotliVal = $gdBrotliBitReader;
  var BrotliDictionary: $GdBrotliVal = $gdBrotliDictionary;
  var HuffmanCode: $GdBrotliVal = $gdBrotliHuffman.HuffmanCode;
  var BrotliBuildHuffmanTable: $GdBrotliVal = $gdBrotliHuffman.BrotliBuildHuffmanTable;
  var Context: $GdBrotliVal = $gdBrotliContext;
  var Prefix: $GdBrotliVal = $gdBrotliPrefix;
  var Transform: $GdBrotliVal = $gdBrotliTransform;

  var kDefaultCodeLength: $GdBrotliVal = 8;
  var kCodeLengthRepeatCode: $GdBrotliVal = 16;
  var kNumLiteralCodes: $GdBrotliVal = 256;
  var kNumInsertAndCopyCodes: $GdBrotliVal = 704;
  var kNumBlockLengthCodes: $GdBrotliVal = 26;
  var kLiteralContextBits: $GdBrotliVal = 6;
  var kDistanceContextBits: $GdBrotliVal = 2;

  var HUFFMAN_TABLE_BITS: $GdBrotliVal = 8;
  var HUFFMAN_TABLE_MASK: $GdBrotliVal = 0xff;

  var HUFFMAN_MAX_TABLE_SIZE: $GdBrotliVal = 1080;

  var CODE_LENGTH_CODES: $GdBrotliVal = 18;
  var kCodeLengthCodeOrder: $GdBrotliVal = new Uint8Array([
    1, 2, 3, 4, 0, 5, 17, 6, 16, 7, 8, 9, 10, 11, 12, 13, 14, 15,
  ]);

  var NUM_DISTANCE_SHORT_CODES: $GdBrotliVal = 16;
  var kDistanceShortCodeIndexOffset: $GdBrotliVal = new Uint8Array([
    3, 2, 1, 0, 3, 3, 3, 3, 3, 3, 2, 2, 2, 2, 2, 2
  ]);

  var kDistanceShortCodeValueOffset: $GdBrotliVal = new Int8Array([
    0, 0, 0, 0, -1, 1, -2, 2, -3, 3, -1, 1, -2, 2, -3, 3
  ]);

  var kMaxHuffmanTableSize: $GdBrotliVal = new Uint16Array([
    256, 402, 436, 468, 500, 534, 566, 598, 630, 662, 694, 726, 758, 790, 822,
    854, 886, 920, 952, 984, 1016, 1048, 1080
  ]);

  function DecodeWindowBits(br: $GdBrotliVal) {
    var n: $GdBrotliVal;
    if (br.readBits(1) === 0) {
      return 16;
    }
    
    n = br.readBits(3);
    if (n > 0) {
      return 17 + n;
    }
    
    n = br.readBits(3);
    if (n > 0) {
      return 8 + n;
    }
    
    return 17;
  }


  function DecodeVarLenUint8(br: $GdBrotliVal) {
    if (br.readBits(1)) {
      var nbits: $GdBrotliVal = br.readBits(3);
      if (nbits === 0) {
        return 1;
      } else {
        return br.readBits(nbits) + (1 << nbits);
      }
    }
    return 0;
  }

  class MetaBlockLength {
    meta_block_length: number = 0;
    input_end: number = 0;
    is_uncompressed: number = 0;
    is_metadata: boolean = false;
  }

  function DecodeMetaBlockLength(br: $GdBrotliVal) {
    var out: $GdBrotliVal = new MetaBlockLength;  
    var size_nibbles: $GdBrotliVal;
    var size_bytes: $GdBrotliVal;
    var i: $GdBrotliVal;
    
    out.input_end = br.readBits(1);
    if (out.input_end && br.readBits(1)) {
      return out;
    }
    
    size_nibbles = br.readBits(2) + 4;
    if (size_nibbles === 7) {
      out.is_metadata = true;
      
      if (br.readBits(1) !== 0)
        throw new Error('Invalid reserved bit');
      
      size_bytes = br.readBits(2);
      if (size_bytes === 0)
        return out;
      
      for (i = 0; i < size_bytes; i++) {
        var next_byte: $GdBrotliVal = br.readBits(8);
        if (i + 1 === size_bytes && size_bytes > 1 && next_byte === 0)
          throw new Error('Invalid size byte');
        
        out.meta_block_length |= next_byte << (i * 8);
      }
    } else {
      for (i = 0; i < size_nibbles; ++i) {
        var next_nibble: $GdBrotliVal = br.readBits(4);
        if (i + 1 === size_nibbles && size_nibbles > 4 && next_nibble === 0)
          throw new Error('Invalid size nibble');
        
        out.meta_block_length |= next_nibble << (i * 4);
      }
    }
    
    out.meta_block_length = out.meta_block_length + 1;
    
    if (!out.input_end && !out.is_metadata) {
      out.is_uncompressed = br.readBits(1);
    }
    
    return out;
  }


  function ReadSymbol(table: $GdBrotliVal, index: $GdBrotliVal, br: $GdBrotliVal) {
      var nbits: $GdBrotliVal;
    br.fillBitWindow();
    index += (br.val_ >>> br.bit_pos_) & HUFFMAN_TABLE_MASK;
    nbits = table[index].bits - HUFFMAN_TABLE_BITS;
    if (nbits > 0) {
      br.bit_pos_ += HUFFMAN_TABLE_BITS;
      index += table[index].value;
      index += (br.val_ >>> br.bit_pos_) & ((1 << nbits) - 1);
    }
    br.bit_pos_ += table[index].bits;
    return table[index].value;
  }

  function ReadHuffmanCodeLengths(code_length_code_lengths: $GdBrotliVal, num_symbols: $GdBrotliVal, code_lengths: $GdBrotliVal, br: $GdBrotliVal) {
    var symbol: $GdBrotliVal = 0;
    var prev_code_len: $GdBrotliVal = kDefaultCodeLength;
    var repeat: $GdBrotliVal = 0;
    var repeat_code_len: $GdBrotliVal = 0;
    var space: $GdBrotliVal = 32768;
    
    var table: $GdBrotliVal = [];
    for (var i: $GdBrotliVal = 0; i < 32; i++)
      table.push(new HuffmanCode(0, 0));
    
    BrotliBuildHuffmanTable(table, 0, 5, code_length_code_lengths, CODE_LENGTH_CODES);

    while (symbol < num_symbols && space > 0) {
      var p: $GdBrotliVal = 0;
      var code_len: $GdBrotliVal;
      
      br.readMoreInput();
      br.fillBitWindow();
      p += (br.val_ >>> br.bit_pos_) & 31;
      br.bit_pos_ += table[p].bits;
      code_len = table[p].value & 0xff;
      if (code_len < kCodeLengthRepeatCode) {
        repeat = 0;
        code_lengths[symbol++] = code_len;
        if (code_len !== 0) {
          prev_code_len = code_len;
          space -= 32768 >> code_len;
        }
      } else {
        var extra_bits: $GdBrotliVal = code_len - 14;
        var old_repeat: $GdBrotliVal;
        var repeat_delta: $GdBrotliVal;
        var new_len: $GdBrotliVal = 0;
        if (code_len === kCodeLengthRepeatCode) {
          new_len = prev_code_len;
        }
        if (repeat_code_len !== new_len) {
          repeat = 0;
          repeat_code_len = new_len;
        }
        old_repeat = repeat;
        if (repeat > 0) {
          repeat -= 2;
          repeat <<= extra_bits;
        }
        repeat += br.readBits(extra_bits) + 3;
        repeat_delta = repeat - old_repeat;
        if (symbol + repeat_delta > num_symbols) {
          throw new Error('[ReadHuffmanCodeLengths] symbol + repeat_delta > num_symbols');
        }
        
        for (var x: $GdBrotliVal = 0; x < repeat_delta; x++)
          code_lengths[symbol + x] = repeat_code_len;
        
        symbol += repeat_delta;
        
        if (repeat_code_len !== 0) {
          space -= repeat_delta << (15 - repeat_code_len);
        }
      }
    }
    if (space !== 0) {
      throw new Error("[ReadHuffmanCodeLengths] space = " + space);
    }
    
    for (; symbol < num_symbols; symbol++)
      code_lengths[symbol] = 0;
  }

  function ReadHuffmanCode(alphabet_size: $GdBrotliVal, tables: $GdBrotliVal, table: $GdBrotliVal, br: $GdBrotliVal) {
    var table_size: $GdBrotliVal = 0;
    var simple_code_or_skip: $GdBrotliVal;
    var code_lengths: $GdBrotliVal = new Uint8Array(alphabet_size);
    
    br.readMoreInput();
    
    
    simple_code_or_skip = br.readBits(2);
    if (simple_code_or_skip === 1) {
      
      var i: $GdBrotliVal;
      var max_bits_counter: $GdBrotliVal = alphabet_size - 1;
      var max_bits: $GdBrotliVal = 0;
      var symbols: $GdBrotliVal = new Int32Array(4);
      var num_symbols: $GdBrotliVal = br.readBits(2) + 1;
      while (max_bits_counter) {
        max_bits_counter >>= 1;
        ++max_bits;
      }

      for (i = 0; i < num_symbols; ++i) {
        symbols[i] = br.readBits(max_bits) % alphabet_size;
        code_lengths[symbols[i]] = 2;
      }
      code_lengths[symbols[0]] = 1;
      switch (num_symbols) {
        case 1:
          break;
        case 3:
          if ((symbols[0] === symbols[1]) ||
              (symbols[0] === symbols[2]) ||
              (symbols[1] === symbols[2])) {
            throw new Error('[ReadHuffmanCode] invalid symbols');
          }
          break;
        case 2:
          if (symbols[0] === symbols[1]) {
            throw new Error('[ReadHuffmanCode] invalid symbols');
          }
          
          code_lengths[symbols[1]] = 1;
          break;
        case 4:
          if ((symbols[0] === symbols[1]) ||
              (symbols[0] === symbols[2]) ||
              (symbols[0] === symbols[3]) ||
              (symbols[1] === symbols[2]) ||
              (symbols[1] === symbols[3]) ||
              (symbols[2] === symbols[3])) {
            throw new Error('[ReadHuffmanCode] invalid symbols');
          }
          
          if (br.readBits(1)) {
            code_lengths[symbols[2]] = 3;
            code_lengths[symbols[3]] = 3;
          } else {
            code_lengths[symbols[0]] = 2;
          }
          break;
      }
    } else {  
      var i: $GdBrotliVal;
      var code_length_code_lengths: $GdBrotliVal = new Uint8Array(CODE_LENGTH_CODES);
      var space: $GdBrotliVal = 32;
      var num_codes: $GdBrotliVal = 0;
      
      var huff: $GdBrotliVal = [
        new HuffmanCode(2, 0), new HuffmanCode(2, 4), new HuffmanCode(2, 3), new HuffmanCode(3, 2), 
        new HuffmanCode(2, 0), new HuffmanCode(2, 4), new HuffmanCode(2, 3), new HuffmanCode(4, 1),
        new HuffmanCode(2, 0), new HuffmanCode(2, 4), new HuffmanCode(2, 3), new HuffmanCode(3, 2), 
        new HuffmanCode(2, 0), new HuffmanCode(2, 4), new HuffmanCode(2, 3), new HuffmanCode(4, 5)
      ];
      for (i = simple_code_or_skip; i < CODE_LENGTH_CODES && space > 0; ++i) {
        var code_len_idx: $GdBrotliVal = kCodeLengthCodeOrder[i];
        var p: $GdBrotliVal = 0;
        var v: $GdBrotliVal;
        br.fillBitWindow();
        p += (br.val_ >>> br.bit_pos_) & 15;
        br.bit_pos_ += huff[p].bits;
        v = huff[p].value;
        code_length_code_lengths[code_len_idx] = v;
        if (v !== 0) {
          space -= (32 >> v);
          ++num_codes;
        }
      }
      
      if (!(num_codes === 1 || space === 0))
        throw new Error('[ReadHuffmanCode] invalid num_codes or space');
      
      ReadHuffmanCodeLengths(code_length_code_lengths, alphabet_size, code_lengths, br);
    }
    
    table_size = BrotliBuildHuffmanTable(tables, table, HUFFMAN_TABLE_BITS, code_lengths, alphabet_size);
    
    if (table_size === 0) {
      throw new Error("[ReadHuffmanCode] BuildHuffmanTable failed: ");
    }
    
    return table_size;
  }

  function ReadBlockLength(table: $GdBrotliVal, index: $GdBrotliVal, br: $GdBrotliVal) {
    var code: $GdBrotliVal;
    var nbits: $GdBrotliVal;
    code = ReadSymbol(table, index, br);
    nbits = Prefix.kBlockLengthPrefixCode[code].nbits;
    return Prefix.kBlockLengthPrefixCode[code].offset + br.readBits(nbits);
  }

  function TranslateShortCodes(code: $GdBrotliVal, ringbuffer: $GdBrotliVal, index: $GdBrotliVal) {
    var val: $GdBrotliVal;
    if (code < NUM_DISTANCE_SHORT_CODES) {
      index += kDistanceShortCodeIndexOffset[code];
      index &= 3;
      val = ringbuffer[index] + kDistanceShortCodeValueOffset[code];
    } else {
      val = code - NUM_DISTANCE_SHORT_CODES + 1;
    }
    return val;
  }

  function MoveToFront(v: $GdBrotliVal, index: $GdBrotliVal) {
    var value: $GdBrotliVal = v[index];
    var i: $GdBrotliVal = index;
    for (; i; --i) v[i] = v[i - 1];
    v[0] = value;
  }

  function InverseMoveToFrontTransform(v: $GdBrotliVal, v_len: $GdBrotliVal) {
    var mtf: $GdBrotliVal = new Uint8Array(256);
    var i: $GdBrotliVal;
    for (i = 0; i < 256; ++i) {
      mtf[i] = i;
    }
    for (i = 0; i < v_len; ++i) {
      var index: $GdBrotliVal = v[i];
      v[i] = mtf[index];
      if (index) MoveToFront(mtf, index);
    }
  }


  class HuffmanTreeGroup {
    alphabet_size: number;
    num_htrees: number;
    codes: object;
    htrees: Uint32Array;
    constructor(alphabet_size: number, num_htrees: number) {
      this.alphabet_size = alphabet_size;
      this.num_htrees = num_htrees;
      this.codes = new Array(num_htrees + num_htrees * kMaxHuffmanTableSize[(alphabet_size + 31) >>> 5]);
      this.htrees = new Uint32Array(num_htrees);
    }
    decode(br: $GdBrotliVal): void {
      let i: number;
      let table_size: number;
      let next: $GdBrotliVal = 0;
      for (i = 0; i < this.num_htrees; ++i) {
        this.htrees[i] = next;
        table_size = ReadHuffmanCode(this.alphabet_size, this.codes, next, br);
        next += table_size;
      }
    }
  }

  function DecodeContextMap(context_map_size: $GdBrotliVal, br: $GdBrotliVal) {
    var out: $GdBrotliVal = { num_htrees: null, context_map: null };
    var use_rle_for_zeros: $GdBrotliVal;
    var max_run_length_prefix: $GdBrotliVal = 0;
    var table: $GdBrotliVal;
    var i: $GdBrotliVal;
    
    br.readMoreInput();
    var num_htrees: $GdBrotliVal = out.num_htrees = DecodeVarLenUint8(br) + 1;

    var context_map: $GdBrotliVal = out.context_map = new Uint8Array(context_map_size);
    if (num_htrees <= 1) {
      return out;
    }

    use_rle_for_zeros = br.readBits(1);
    if (use_rle_for_zeros) {
      max_run_length_prefix = br.readBits(4) + 1;
    }
    
    table = [];
    for (i = 0; i < HUFFMAN_MAX_TABLE_SIZE; i++) {
      table[i] = new HuffmanCode(0, 0);
    }
    
    ReadHuffmanCode(num_htrees + max_run_length_prefix, table, 0, br);
    
    for (i = 0; i < context_map_size;) {
      var code: $GdBrotliVal;

      br.readMoreInput();
      code = ReadSymbol(table, 0, br);
      if (code === 0) {
        context_map[i] = 0;
        ++i;
      } else if (code <= max_run_length_prefix) {
        var reps: $GdBrotliVal = 1 + (1 << code) + br.readBits(code);
        while (--reps) {
          if (i >= context_map_size) {
            throw new Error("[DecodeContextMap] i >= context_map_size");
          }
          context_map[i] = 0;
          ++i;
        }
      } else {
        context_map[i] = code - max_run_length_prefix;
        ++i;
      }
    }
    if (br.readBits(1)) {
      InverseMoveToFrontTransform(context_map, context_map_size);
    }
    
    return out;
  }

  function DecodeBlockType(max_block_type: $GdBrotliVal, trees: $GdBrotliVal, tree_type: $GdBrotliVal, block_types: $GdBrotliVal, ringbuffers: $GdBrotliVal, indexes: $GdBrotliVal, br: $GdBrotliVal) {
    var ringbuffer: $GdBrotliVal = tree_type * 2;
    var index: $GdBrotliVal = tree_type;
    var type_code: $GdBrotliVal = ReadSymbol(trees, tree_type * HUFFMAN_MAX_TABLE_SIZE, br);
    var block_type: $GdBrotliVal;
    if (type_code === 0) {
      block_type = ringbuffers[ringbuffer + (indexes[index] & 1)];
    } else if (type_code === 1) {
      block_type = ringbuffers[ringbuffer + ((indexes[index] - 1) & 1)] + 1;
    } else {
      block_type = type_code - 2;
    }
    if (block_type >= max_block_type) {
      block_type -= max_block_type;
    }
    block_types[tree_type] = block_type;
    ringbuffers[ringbuffer + (indexes[index] & 1)] = block_type;
    indexes[index] = indexes[index] + 1;
  }

  function CopyUncompressedBlockToOutput(output: $GdBrotliVal, len: $GdBrotliVal, pos: $GdBrotliVal, ringbuffer: $GdBrotliVal, ringbuffer_mask: $GdBrotliVal, br: $GdBrotliVal) {
    var rb_size: $GdBrotliVal = ringbuffer_mask + 1;
    var rb_pos: $GdBrotliVal = pos & ringbuffer_mask;
    var br_pos: $GdBrotliVal = br.pos_ & BrotliBitReader.IBUF_MASK;
    var nbytes: $GdBrotliVal;

    
    if (len < 8 || br.bit_pos_ + (len << 3) < br.bit_end_pos_) {
      while (len-- > 0) {
        br.readMoreInput();
        ringbuffer[rb_pos++] = br.readBits(8);
        if (rb_pos === rb_size) {
          output.write(ringbuffer, rb_size);
          rb_pos = 0;
        }
      }
      return;
    }

    if (br.bit_end_pos_ < 32) {
      throw new Error('[CopyUncompressedBlockToOutput] br.bit_end_pos_ < 32');
    }

    
    while (br.bit_pos_ < 32) {
      ringbuffer[rb_pos] = (br.val_ >>> br.bit_pos_);
      br.bit_pos_ += 8;
      ++rb_pos;
      --len;
    }

    
    nbytes = (br.bit_end_pos_ - br.bit_pos_) >> 3;
    if (br_pos + nbytes > BrotliBitReader.IBUF_MASK) {
      var tail: $GdBrotliVal = BrotliBitReader.IBUF_MASK + 1 - br_pos;
      for (var x: $GdBrotliVal = 0; x < tail; x++)
        ringbuffer[rb_pos + x] = br.buf_[br_pos + x];
      
      nbytes -= tail;
      rb_pos += tail;
      len -= tail;
      br_pos = 0;
    }

    for (var x: $GdBrotliVal = 0; x < nbytes; x++)
      ringbuffer[rb_pos + x] = br.buf_[br_pos + x];
    
    rb_pos += nbytes;
    len -= nbytes;

    
    if (rb_pos >= rb_size) {
      output.write(ringbuffer, rb_size);
      rb_pos -= rb_size;    
      for (var x: $GdBrotliVal = 0; x < rb_pos; x++)
        ringbuffer[x] = ringbuffer[rb_size + x];
    }

    
    while (rb_pos + len >= rb_size) {
      nbytes = rb_size - rb_pos;
      if (br.input_.read(ringbuffer, rb_pos, nbytes) < nbytes) {
        throw new Error('[CopyUncompressedBlockToOutput] not enough bytes');
      }
      output.write(ringbuffer, rb_size);
      len -= nbytes;
      rb_pos = 0;
    }

    
    if (br.input_.read(ringbuffer, rb_pos, len) < len) {
      throw new Error('[CopyUncompressedBlockToOutput] not enough bytes');
    }

    
    br.reset();
  }


  function JumpToByteBoundary(br: $GdBrotliVal) {
    var new_bit_pos: $GdBrotliVal = (br.bit_pos_ + 7) & ~7;
    var pad_bits: $GdBrotliVal = br.readBits(new_bit_pos - br.bit_pos_);
    return pad_bits == 0;
  }

  function BrotliDecompressedSize(buffer: $GdBrotliVal) {
    var input: $GdBrotliVal = new BrotliInput(buffer);
    var br: $GdBrotliVal = new BrotliBitReader(input);
    DecodeWindowBits(br);
    var out: $GdBrotliVal = DecodeMetaBlockLength(br);
    return out.meta_block_length;
  }

  exports.BrotliDecompressedSize = BrotliDecompressedSize;

  function BrotliDecompressBuffer(buffer: $GdBrotliVal, output_size: $GdBrotliVal) {
    var input: $GdBrotliVal = new BrotliInput(buffer);
    
    if (output_size == null) {
      output_size = BrotliDecompressedSize(buffer);
    }
    
    var output_buffer: $GdBrotliVal = new Uint8Array(output_size);
    var output: $GdBrotliVal = new BrotliOutput(output_buffer);
    
    BrotliDecompress(input, output);
    
    if (output.pos < output.buffer.length) {
      output.buffer = output.buffer.subarray(0, output.pos);
    }
    
    return output.buffer;
  }

  exports.BrotliDecompressBuffer = BrotliDecompressBuffer;

  function BrotliDecompress(input: $GdBrotliVal, output: $GdBrotliVal) {
    var i: $GdBrotliVal;
    var pos: $GdBrotliVal = 0;
    var input_end: $GdBrotliVal = 0;
    var window_bits: $GdBrotliVal = 0;
    var max_backward_distance: $GdBrotliVal;
    var max_distance: $GdBrotliVal = 0;
    var ringbuffer_size: $GdBrotliVal;
    var ringbuffer_mask: $GdBrotliVal;
    var ringbuffer: $GdBrotliVal;
    var ringbuffer_end: $GdBrotliVal;
    
    
    var dist_rb: $GdBrotliVal = [ 16, 15, 11, 4 ];
    var dist_rb_idx: $GdBrotliVal = 0;
    
    var prev_byte1: $GdBrotliVal = 0;
    var prev_byte2: $GdBrotliVal = 0;
    var hgroup: $GdBrotliVal = [new HuffmanTreeGroup(0, 0), new HuffmanTreeGroup(0, 0), new HuffmanTreeGroup(0, 0)];
    var block_type_trees: $GdBrotliVal;
    var block_len_trees: $GdBrotliVal;
    var br: $GdBrotliVal;

    
    var kRingBufferWriteAheadSlack: $GdBrotliVal = 128 + BrotliBitReader.READ_SIZE;

    br = new BrotliBitReader(input);

    
    window_bits = DecodeWindowBits(br);
    max_backward_distance = (1 << window_bits) - 16;

    ringbuffer_size = 1 << window_bits;
    ringbuffer_mask = ringbuffer_size - 1;
    ringbuffer = new Uint8Array(ringbuffer_size + kRingBufferWriteAheadSlack + BrotliDictionary.maxDictionaryWordLength);
    ringbuffer_end = ringbuffer_size;

    block_type_trees = [];
    block_len_trees = [];
    for (var x: $GdBrotliVal = 0; x < 3 * HUFFMAN_MAX_TABLE_SIZE; x++) {
      block_type_trees[x] = new HuffmanCode(0, 0);
      block_len_trees[x] = new HuffmanCode(0, 0);
    }

    while (!input_end) {
      var meta_block_remaining_len: $GdBrotliVal = 0;
      var is_uncompressed: $GdBrotliVal;
      var block_length: $GdBrotliVal = [ 1 << 28, 1 << 28, 1 << 28 ];
      var block_type: $GdBrotliVal = [ 0 ];
      var num_block_types: $GdBrotliVal = [ 1, 1, 1 ];
      var block_type_rb: $GdBrotliVal = [ 0, 1, 0, 1, 0, 1 ];
      var block_type_rb_index: $GdBrotliVal = [ 0 ];
      var distance_postfix_bits: $GdBrotliVal;
      var num_direct_distance_codes: $GdBrotliVal;
      var distance_postfix_mask: $GdBrotliVal;
      var num_distance_codes: $GdBrotliVal;
      var context_map: $GdBrotliVal = null;
      var context_modes: $GdBrotliVal = null;
      var num_literal_htrees: $GdBrotliVal;
      var dist_context_map: $GdBrotliVal = null;
      var num_dist_htrees: $GdBrotliVal;
      var context_offset: $GdBrotliVal = 0;
      var context_map_slice: $GdBrotliVal = null;
      var literal_htree_index: $GdBrotliVal = 0;
      var dist_context_offset: $GdBrotliVal = 0;
      var dist_context_map_slice: $GdBrotliVal = null;
      var dist_htree_index: $GdBrotliVal = 0;
      var context_lookup_offset1: $GdBrotliVal = 0;
      var context_lookup_offset2: $GdBrotliVal = 0;
      var context_mode: $GdBrotliVal;
      var htree_command: $GdBrotliVal;

      for (i = 0; i < 3; ++i) {
        hgroup[i].codes = null;
        hgroup[i].htrees = null;
      }

      br.readMoreInput();
      
      var _out: $GdBrotliVal = DecodeMetaBlockLength(br);
      meta_block_remaining_len = _out.meta_block_length;
      if (pos + meta_block_remaining_len > output.buffer.length) {
        
        var tmp: $GdBrotliVal = new Uint8Array( pos + meta_block_remaining_len );
        tmp.set( output.buffer );
        output.buffer = tmp;
      }    
      input_end = _out.input_end;
      is_uncompressed = _out.is_uncompressed;
      
      if (_out.is_metadata) {
        JumpToByteBoundary(br);
        
        for (; meta_block_remaining_len > 0; --meta_block_remaining_len) {
          br.readMoreInput();
          
          br.readBits(8);
        }
        
        continue;
      }
      
      if (meta_block_remaining_len === 0) {
        continue;
      }
      
      if (is_uncompressed) {
        br.bit_pos_ = (br.bit_pos_ + 7) & ~7;
        CopyUncompressedBlockToOutput(output, meta_block_remaining_len, pos,
                                      ringbuffer, ringbuffer_mask, br);
        pos += meta_block_remaining_len;
        continue;
      }
      
      for (i = 0; i < 3; ++i) {
        num_block_types[i] = DecodeVarLenUint8(br) + 1;
        if (num_block_types[i] >= 2) {
          ReadHuffmanCode(num_block_types[i] + 2, block_type_trees, i * HUFFMAN_MAX_TABLE_SIZE, br);
          ReadHuffmanCode(kNumBlockLengthCodes, block_len_trees, i * HUFFMAN_MAX_TABLE_SIZE, br);
          block_length[i] = ReadBlockLength(block_len_trees, i * HUFFMAN_MAX_TABLE_SIZE, br);
          block_type_rb_index[i] = 1;
        }
      }
      
      br.readMoreInput();
      
      distance_postfix_bits = br.readBits(2);
      num_direct_distance_codes = NUM_DISTANCE_SHORT_CODES + (br.readBits(4) << distance_postfix_bits);
      distance_postfix_mask = (1 << distance_postfix_bits) - 1;
      num_distance_codes = (num_direct_distance_codes + (48 << distance_postfix_bits));
      context_modes = new Uint8Array(num_block_types[0]);

      for (i = 0; i < num_block_types[0]; ++i) {
         br.readMoreInput();
         context_modes[i] = (br.readBits(2) << 1);
      }
      
      var _o1: $GdBrotliVal = DecodeContextMap(num_block_types[0] << kLiteralContextBits, br);
      num_literal_htrees = _o1.num_htrees;
      context_map = _o1.context_map;
      
      var _o2: $GdBrotliVal = DecodeContextMap(num_block_types[2] << kDistanceContextBits, br);
      num_dist_htrees = _o2.num_htrees;
      dist_context_map = _o2.context_map;
      
      hgroup[0] = new HuffmanTreeGroup(kNumLiteralCodes, num_literal_htrees);
      hgroup[1] = new HuffmanTreeGroup(kNumInsertAndCopyCodes, num_block_types[1]);
      hgroup[2] = new HuffmanTreeGroup(num_distance_codes, num_dist_htrees);

      for (i = 0; i < 3; ++i) {
        hgroup[i].decode(br);
      }

      context_map_slice = 0;
      dist_context_map_slice = 0;
      context_mode = context_modes[block_type[0]];
      context_lookup_offset1 = Context.lookupOffsets[context_mode];
      context_lookup_offset2 = Context.lookupOffsets[context_mode + 1];
      htree_command = hgroup[1].htrees[0];

      while (meta_block_remaining_len > 0) {
        var cmd_code: $GdBrotliVal;
        var range_idx: $GdBrotliVal;
        var insert_code: $GdBrotliVal;
        var copy_code: $GdBrotliVal;
        var insert_length: $GdBrotliVal;
        var copy_length: $GdBrotliVal;
        var distance_code: $GdBrotliVal;
        var distance: $GdBrotliVal;
        var context: $GdBrotliVal;
        var j: $GdBrotliVal;
        var copy_dst: $GdBrotliVal;

        br.readMoreInput();
        
        if (block_length[1] === 0) {
          DecodeBlockType(num_block_types[1],
                          block_type_trees, 1, block_type, block_type_rb,
                          block_type_rb_index, br);
          block_length[1] = ReadBlockLength(block_len_trees, HUFFMAN_MAX_TABLE_SIZE, br);
          htree_command = hgroup[1].htrees[block_type[1]];
        }
        block_length[1] = block_length[1] - 1;
        cmd_code = ReadSymbol(hgroup[1].codes, htree_command, br);
        range_idx = cmd_code >> 6;
        if (range_idx >= 2) {
          range_idx -= 2;
          distance_code = -1;
        } else {
          distance_code = 0;
        }
        insert_code = Prefix.kInsertRangeLut[range_idx] + ((cmd_code >> 3) & 7);
        copy_code = Prefix.kCopyRangeLut[range_idx] + (cmd_code & 7);
        insert_length = Prefix.kInsertLengthPrefixCode[insert_code].offset +
            br.readBits(Prefix.kInsertLengthPrefixCode[insert_code].nbits);
        copy_length = Prefix.kCopyLengthPrefixCode[copy_code].offset +
            br.readBits(Prefix.kCopyLengthPrefixCode[copy_code].nbits);
        prev_byte1 = ringbuffer[pos-1 & ringbuffer_mask];
        prev_byte2 = ringbuffer[pos-2 & ringbuffer_mask];
        for (j = 0; j < insert_length; ++j) {
          br.readMoreInput();

          if (block_length[0] === 0) {
            DecodeBlockType(num_block_types[0],
                            block_type_trees, 0, block_type, block_type_rb,
                            block_type_rb_index, br);
            block_length[0] = ReadBlockLength(block_len_trees, 0, br);
            context_offset = block_type[0] << kLiteralContextBits;
            context_map_slice = context_offset;
            context_mode = context_modes[block_type[0]];
            context_lookup_offset1 = Context.lookupOffsets[context_mode];
            context_lookup_offset2 = Context.lookupOffsets[context_mode + 1];
          }
          context = (Context.lookup[context_lookup_offset1 + prev_byte1] |
                     Context.lookup[context_lookup_offset2 + prev_byte2]);
          literal_htree_index = context_map[context_map_slice + context];
          block_length[0] = block_length[0] - 1;
          prev_byte2 = prev_byte1;
          prev_byte1 = ReadSymbol(hgroup[0].codes, hgroup[0].htrees[literal_htree_index], br);
          ringbuffer[pos & ringbuffer_mask] = prev_byte1;
          if ((pos & ringbuffer_mask) === ringbuffer_mask) {
            output.write(ringbuffer, ringbuffer_size);
          }
          ++pos;
        }
        meta_block_remaining_len -= insert_length;
        if (meta_block_remaining_len <= 0) break;

        if (distance_code < 0) {
          var context: $GdBrotliVal;
          
          br.readMoreInput();
          if (block_length[2] === 0) {
            DecodeBlockType(num_block_types[2],
                            block_type_trees, 2, block_type, block_type_rb,
                            block_type_rb_index, br);
            block_length[2] = ReadBlockLength(block_len_trees, 2 * HUFFMAN_MAX_TABLE_SIZE, br);
            dist_context_offset = block_type[2] << kDistanceContextBits;
            dist_context_map_slice = dist_context_offset;
          }
          block_length[2] = block_length[2] - 1;
          context = (copy_length > 4 ? 3 : copy_length - 2) & 0xff;
          dist_htree_index = dist_context_map[dist_context_map_slice + context];
          distance_code = ReadSymbol(hgroup[2].codes, hgroup[2].htrees[dist_htree_index], br);
          if (distance_code >= num_direct_distance_codes) {
            var nbits: $GdBrotliVal;
            var postfix: $GdBrotliVal;
            var offset: $GdBrotliVal;
            distance_code -= num_direct_distance_codes;
            postfix = distance_code & distance_postfix_mask;
            distance_code >>= distance_postfix_bits;
            nbits = (distance_code >> 1) + 1;
            offset = ((2 + (distance_code & 1)) << nbits) - 4;
            distance_code = num_direct_distance_codes +
                ((offset + br.readBits(nbits)) <<
                 distance_postfix_bits) + postfix;
          }
        }

        
        
        distance = TranslateShortCodes(distance_code, dist_rb, dist_rb_idx);
        if (distance < 0) {
          throw new Error('[BrotliDecompress] invalid distance');
        }

        if (pos < max_backward_distance &&
            max_distance !== max_backward_distance) {
          max_distance = pos;
        } else {
          max_distance = max_backward_distance;
        }

        copy_dst = pos & ringbuffer_mask;

        if (distance > max_distance) {
          if (copy_length >= BrotliDictionary.minDictionaryWordLength &&
              copy_length <= BrotliDictionary.maxDictionaryWordLength) {
            var offset: $GdBrotliVal = BrotliDictionary.offsetsByLength[copy_length];
            var word_id: $GdBrotliVal = distance - max_distance - 1;
            var shift: $GdBrotliVal = BrotliDictionary.sizeBitsByLength[copy_length];
            var mask: $GdBrotliVal = (1 << shift) - 1;
            var word_idx: $GdBrotliVal = word_id & mask;
            var transform_idx: $GdBrotliVal = word_id >> shift;
            offset += word_idx * copy_length;
            if (transform_idx < Transform.kNumTransforms) {
              var len: $GdBrotliVal = Transform.transformDictionaryWord(ringbuffer, copy_dst, offset, copy_length, transform_idx);
              copy_dst += len;
              pos += len;
              meta_block_remaining_len -= len;
              if (copy_dst >= ringbuffer_end) {
                output.write(ringbuffer, ringbuffer_size);
                
                for (var _x: $GdBrotliVal = 0; _x < (copy_dst - ringbuffer_end); _x++)
                  ringbuffer[_x] = ringbuffer[ringbuffer_end + _x];
              }
            } else {
              throw new Error("Invalid backward reference. pos: " + pos + " distance: " + distance +
                " len: " + copy_length + " bytes left: " + meta_block_remaining_len);
            }
          } else {
            throw new Error("Invalid backward reference. pos: " + pos + " distance: " + distance +
              " len: " + copy_length + " bytes left: " + meta_block_remaining_len);
          }
        } else {
          if (distance_code > 0) {
            dist_rb[dist_rb_idx & 3] = distance;
            ++dist_rb_idx;
          }

          if (copy_length > meta_block_remaining_len) {
            throw new Error("Invalid backward reference. pos: " + pos + " distance: " + distance +
              " len: " + copy_length + " bytes left: " + meta_block_remaining_len);
          }

          for (j = 0; j < copy_length; ++j) {
            ringbuffer[pos & ringbuffer_mask] = ringbuffer[(pos - distance) & ringbuffer_mask];
            if ((pos & ringbuffer_mask) === ringbuffer_mask) {
              output.write(ringbuffer, ringbuffer_size);
            }
            ++pos;
            --meta_block_remaining_len;
          }
        }

        
        
        
        prev_byte1 = ringbuffer[(pos - 1) & ringbuffer_mask];
        prev_byte2 = ringbuffer[(pos - 2) & ringbuffer_mask];
      }

      
      pos &= 0x3fffffff;
    }

    output.write(ringbuffer, pos & ringbuffer_mask);
  }

  exports.BrotliDecompress = BrotliDecompress;

  $gdBrotliDictionary.init();
  return module.exports;
})();
class $GdBrotliOutput {
  out: number[] = [];
  max: number;
  buffer: Uint8Array = new Uint8Array(0);
  constructor(max: number) {
    this.max = max;
  }
  write(buf: Uint8Array, count: number): number {
    if (this.max >= 0 && this.out.length + count > this.max) {
      throw new Error("Output buffer is not large enough");
    }
    for (let i: $GdBrotliVal = 0; i < count; i += 1) this.out.push(buf[i] ?? 0);
    return count;
  }
}
function $gdBrotliDecompress(input: readonly number[], maxout: number): number[] {
  if (input.length === 0) return [];
  const src: Uint8Array = new Uint8Array(input.length);
  for (let i: number = 0; i < input.length; i += 1) src[i] = input[i] ?? 0;
  try {
    const inputObj: $GdBrotliVal = new $gdBrotliStreams.BrotliInput(src);
    const outputObj: $GdBrotliVal = new $GdBrotliOutput(maxout);
    $gdBrotliDecode.BrotliDecompress(inputObj, outputObj);
    return outputObj.out;
  } catch {
    return [];
  }
}
function $gdCompressBytes(input: readonly number[], mode: number): number[] {
  if (input.length === 0) return [];
  if (mode === 0) return $gdFastlzCompress(input);
  if (mode === 1) {
    const fixed = $gdDeflateFixed(input);
    const stored = $gdDeflateStored(input);
    return $gdZlibWrap(input, fixed.length <= stored.length ? fixed : stored);
  }
  if (mode === 2) return $gdZstdCompress(input);
  if (mode === 3) {
    const fixed = $gdDeflateFixed(input);
    const stored = $gdDeflateStored(input);
    return $gdGzipWrap(input, fixed.length <= stored.length ? fixed : stored);
  }
  return [];
}
function $gdDecompressBytes(input: readonly number[], bufferSize: number, mode: number): number[] {
  if (bufferSize <= 0 || input.length === 0) return [];
  let out: number[] = [];
  if (mode === 0) out = $gdFastlzDecompress(input, bufferSize);
  else if (mode === 1) out = $gdZlibDecompress(input);
  else if (mode === 2) out = $gdZstdDecompress(input, bufferSize);
  else if (mode === 3) out = $gdGzipDecompress(input);
  else if (mode === 4) out = $gdBrotliDecompress(input, bufferSize);
  else return [];
  if (out.length > bufferSize) return [];
  return out;
}
function $gdDecompressDynamicBytes(input: readonly number[], maxOutputSize: number, mode: number): number[] {
  if (input.length === 0) return [];
  if (mode !== 1 && mode !== 3 && mode !== 4) return [];
  const out = mode === 1 ? $gdZlibDecompress(input) : mode === 3 ? $gdGzipDecompress(input) : $gdBrotliDecompress(input, maxOutputSize);
  if (maxOutputSize >= 0 && out.length > maxOutputSize) return [];
  return out;
}
`.trim().split("\n")
    : [];
  const variantArithOps = sets.variantArithOps;
  const variantArithNeedNumber =
    variantArithOps.has("sub") || variantArithOps.has("mul") || variantArithOps.has("div") || variantArithOps.has("pow");
  const variantArithHelpers = (() => {
    const lines: string[] = [];
    if (variantArithNeedNumber) {
      lines.push(
        "function $variantNumber(value: Variant): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "  throw new Error(\"Variant arithmetic requires numeric operands\");",
        "}",
      );
    }
    if (variantArithOps.has("sub")) {
      lines.push(
        "function $variantSub(left: Variant, right: Variant): Variant {",
        "  const result = $variantNumber(left) - $variantNumber(right);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
      );
    }
    if (variantArithOps.has("mul")) {
      lines.push(
        "function $variantMul(left: Variant, right: Variant): Variant {",
        "  const result = $variantNumber(left) * $variantNumber(right);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
      );
    }
    if (variantArithOps.has("div")) {
      lines.push(
        "function $variantDiv(left: Variant, right: Variant): Variant {",
        "  const dividend = $variantNumber(left);",
        "  const divisor = $variantNumber(right);",
        "  if (left.kind === \"int\" && right.kind === \"int\") {",
        "    if (divisor === 0) throw new Error(\"Division by zero\");",
        "    return variantInt(Math.trunc(dividend / divisor));",
        "  }",
        "  return variantFloat(dividend / divisor);",
        "}",
      );
    }
    if (variantArithOps.has("mod")) {
      lines.push(
        "function $variantMod(left: Variant, right: Variant): Variant {",
        "  if (left.kind === \"int\" && right.kind === \"int\") {",
        "    if (right.value === 0) throw new Error(\"Division by zero\");",
        "    return variantInt(left.value % right.value);",
        "  }",
        "  throw new Error(\"Variant % requires int operands\");",
        "}",
      );
    }
    if (variantArithOps.has("neg")) {
      lines.push(
        "function $variantNeg(value: Variant): Variant {",
        "  if (value.kind === \"int\") return variantInt(-value.value);",
        "  if (value.kind === \"float\") return variantFloat(-value.value);",
        "  throw new Error(\"Variant unary minus requires numeric operand\");",
        "}",
      );
    }
    if (variantArithOps.has("pow")) {
      lines.push(
        "function $variantPow(left: Variant, right: Variant): Variant {",
        "  const base = $variantNumber(left);",
        "  const exponent = $variantNumber(right);",
        "  const result = Math.pow(base, exponent);",
        "  return left.kind === \"int\" && right.kind === \"int\" ? variantInt(result) : variantFloat(result);",
        "}",
      );
    }
    if (variantArithOps.has("bitwise")) {
      lines.push(
        "function $variantBitwise(left: Variant, right: Variant, operator: string): Variant {",
        "  if (left.kind !== \"int\" || right.kind !== \"int\") throw new Error(\"Variant bitwise operators require int operands\");",
        "  const first = BigInt(left.value);",
        "  const second = BigInt(right.value);",
        "  if (operator === \"&\") return variantInt(Number(first & second));",
        "  if (operator === \"|\") return variantInt(Number(first | second));",
        "  if (operator === \"^\") return variantInt(Number(first ^ second));",
        "  if (operator === \"<<\") return variantInt(Number(first << second));",
        "  return variantInt(Number(first >> second));",
        "}",
      );
    }
    if (variantArithOps.has("bitnot")) {
      lines.push(
        "function $variantBitNot(value: Variant): Variant {",
        "  if (value.kind !== \"int\") throw new Error(\"Variant bitwise not requires an int operand\");",
        "  return variantInt(Number(~BigInt(value.value)));",
        "}",
      );
    }
    if (lines.length > 0) lines.push("");
    return lines;
  })();
  const variantInHelpers = sets.variantInHelpers
    ? [
        "function $variantInEquals(left: Variant, right: Variant): boolean {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value === right.value;",
        "  }",
        "  const leftMeta = left as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  const rightMeta = right as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  if (leftMeta.$variantType === \"transform2d\" || rightMeta.$variantType === \"transform2d\") {",
        "    return leftMeta.$transform2d !== undefined && rightMeta.$transform2d !== undefined && leftMeta.$transform2d.equals(rightMeta.$transform2d as never);",
        "  }",
        "  if (",
        "    leftMeta.$variantType === \"transform3d\" || leftMeta.$variantType === \"basis\" || leftMeta.$variantType === \"aabb\" || leftMeta.$variantType === \"projection\" ||",
        "    rightMeta.$variantType === \"transform3d\" || rightMeta.$variantType === \"basis\" || rightMeta.$variantType === \"aabb\" || rightMeta.$variantType === \"projection\"",
        "  ) {",
        "    if (leftMeta.$variantType !== rightMeta.$variantType) return false;",
        "    return leftMeta.$mathValue !== undefined && rightMeta.$mathValue !== undefined && leftMeta.$mathValue.equals(rightMeta.$mathValue as never);",
        "  }",
        "  if (left.kind !== right.kind) return false;",
        "  if (left.kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (left.kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (left.kind === \"null\") return true;",
        "  if (left.kind === \"vector2\" || left.kind === \"vector2i\" || left.kind === \"vector3\" || left.kind === \"vector3i\" || left.kind === \"vector4\" || left.kind === \"vector4i\" || left.kind === \"rect2\" || left.kind === \"rect2i\" || left.kind === \"color\" || left.kind === \"plane\" || left.kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { toPrintString(): string } }).value.toPrintString() === (right as never as { readonly value: { toPrintString(): string } }).value.toPrintString();",
        "  }",
        "  return left === right;",
        "}",
        "function $variantIn(container: Variant, value: Variant): boolean {",
        "  if (container.kind === \"array\") {",
        "    for (const item of container.value.values()) {",
        "      if (item === null) {",
        "        if (value.kind === \"null\") return true;",
        "      } else if (typeof item === \"number\") {",
        "        if ((value.kind === \"int\" || value.kind === \"float\") && value.value === item) return true;",
        "      } else if (typeof item === \"string\") {",
        "        if (value.kind === \"string\" && value.value === item) return true;",
        "      } else if (typeof item === \"boolean\") {",
        "        if (value.kind === \"bool\" && value.value === item) return true;",
        "      } else if (\"kind\" in item) {",
        "        if ($variantInEquals(item as Variant, value)) return true;",
        "      }",
        "    }",
        "    return false;",
        "  }",
        "  if (container.kind === \"dict\") {",
        "    for (const key of container.value.keys()) {",
        "      if (typeof key === \"string\") {",
        "        if (value.kind === \"string\" && value.value === key) return true;",
        "      } else if ((value.kind === \"int\" || value.kind === \"float\") && value.value === key) {",
        "        return true;",
        "      }",
        "    }",
        "    return false;",
        "  }",
        "  if (container.kind === \"string\") {",
        "    return value.kind === \"string\" && container.value.includes(value.value);",
        "  }",
        "  if (container.kind === \"packed\") {",
        "    const packedKind = container.packedKind;",
        "    for (const item of container.value.values()) {",
        "      if ($variantInEquals($variantPackedBox(item, packedKind), value)) return true;",
        "    }",
        "    return false;",
        "  }",
        "  throw new Error(\"'in' requires an Array, Dictionary, String or packed array\");",
        "}",
        "",
      ]
    : [];
  const variantTruthHelpers = sets.variantTruthHelpers
    ? [
        "function $variantToBool(value: Variant): boolean {",
        "  if ((value as never as { $scriptNull?: boolean }).$scriptNull === true) return false;",
        "  if (value.kind === \"null\") return false;",
        "  if (value.kind === \"bool\") return value.value;",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value !== 0;",
        "  if (value.kind === \"string\") return value.value !== \"\";",
        "  if (value.kind === \"array\") return !value.value.isEmpty();",
        "  if (value.kind === \"dict\") return value.value.size() > 0;",
        "  if (value.kind === \"vector2\" || value.kind === \"vector2i\") return value.value.x !== 0 || value.value.y !== 0;",
        "  if (value.kind === \"vector3\" || value.kind === \"vector3i\") return value.value.x !== 0 || value.value.y !== 0 || value.value.z !== 0;",
        "  if (value.kind === \"vector4\" || value.kind === \"vector4i\") return value.value.x !== 0 || value.value.y !== 0 || value.value.z !== 0 || value.value.w !== 0;",
        "  return true;",
        "}",
        "",
      ]
    : [];
  const variantEqualsValueHelper = sets.variantEqualsValueHelper
    ? [
        "function $variantEqualsValue(left: Variant, right: Variant): boolean {",
        "  const leftMeta = left as never as { $scriptNull?: boolean; $variantType?: string; $callable?: object; $signal?: object; $object?: object; $transform2d?: object; $rid?: number };",
        "  const rightMeta = right as never as { $scriptNull?: boolean; $variantType?: string; $callable?: object; $signal?: object; $object?: object; $transform2d?: object; $rid?: number };",
        "  const leftNull = left.kind === \"null\" || leftMeta.$scriptNull === true;",
        "  const rightNull = right.kind === \"null\" || rightMeta.$scriptNull === true;",
        "  if (leftNull || rightNull) return leftNull && rightNull;",
        "  if (leftMeta.$variantType === \"callable\" || rightMeta.$variantType === \"callable\") {",
        "    return leftMeta.$callable === rightMeta.$callable;",
        "  }",
        "  if (leftMeta.$variantType === \"signal\" || rightMeta.$variantType === \"signal\") {",
        "    return leftMeta.$signal === rightMeta.$signal;",
        "  }",
        "  if (leftMeta.$variantType === \"object\" || rightMeta.$variantType === \"object\") {",
        "    return leftMeta.$object === rightMeta.$object;",
        "  }",
        "  if (leftMeta.$variantType === \"rid\" || rightMeta.$variantType === \"rid\") {",
        "    return leftMeta.$variantType === \"rid\" && rightMeta.$variantType === \"rid\" && leftMeta.$rid === rightMeta.$rid;",
        "  }",
        "  if (leftMeta.$variantType === \"transform2d\" || rightMeta.$variantType === \"transform2d\") {",
        "    const leftTransform = leftMeta.$transform2d as never as { equals(other: never): boolean } | undefined;",
        "    const rightTransform = rightMeta.$transform2d as never as { equals(other: never): boolean } | undefined;",
        "    return leftTransform !== undefined && rightTransform !== undefined && leftTransform.equals(rightTransform as never);",
        "  }",
        "  const customMathLeft = leftMeta.$variantType;",
        "  const customMathRight = rightMeta.$variantType;",
        "  if (",
        "    customMathLeft === \"transform3d\" || customMathLeft === \"basis\" || customMathLeft === \"aabb\" || customMathLeft === \"projection\" ||",
        "    customMathRight === \"transform3d\" || customMathRight === \"basis\" || customMathRight === \"aabb\" || customMathRight === \"projection\"",
        "  ) {",
        "    if (customMathLeft !== customMathRight) return false;",
        "    const leftValue = (leftMeta as never as { $mathValue?: { equals(other: never): boolean } }).$mathValue;",
        "    const rightValue = (rightMeta as never as { $mathValue?: { equals(other: never): boolean } }).$mathValue;",
        "    return leftValue !== undefined && rightValue !== undefined && leftValue.equals(rightValue as never);",
        "  }",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value === right.value;",
        "  }",
        "  if (left.kind !== right.kind) throw new Error(\"Invalid operands in Variant comparison\");",
        "  const kind = left.kind;",
        "  if (kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (kind === \"vector2\" || kind === \"vector2i\" || kind === \"vector3\" || kind === \"vector3i\" || kind === \"vector4\" || kind === \"vector4i\" || kind === \"rect2\" || kind === \"rect2i\" || kind === \"color\" || kind === \"plane\" || kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { equals(other: never): boolean } }).value.equals((right as never as { readonly value: never }).value);",
        "  }",
        "  if (kind === \"packed\") {",
        "    const leftPacked = left as never as { packedKind: string; value: { equals(other: never): boolean } };",
        "    const rightPacked = right as never as { packedKind: string; value: never };",
        "    return leftPacked.packedKind === rightPacked.packedKind && leftPacked.value.equals(rightPacked.value);",
        "  }",
        "  return left === right;",
        "}",
        "",
      ]
    : [];
  const variantDeepEqualsHelper = sets.variantDeepEqualsHelper
    ? [
        "function $asVariantElement(value: GdElement): Variant {",
        "  if (value !== null && typeof value === \"object\" && \"kind\" in value) {",
        "    return value as never as Variant;",
        "  }",
        "  if (value === null) return variantNull();",
        "  if (typeof value === \"number\") return Number.isInteger(value) ? variantInt(value) : variantFloat(value);",
        "  if (typeof value === \"string\") return variantString(value);",
        "  if (typeof value === \"boolean\") return variantBool(value);",
        "  if (value instanceof GdArray) return { kind: \"array\", value: value };",
        "  if (value instanceof GdDict) return { kind: \"dict\", value: value };",
        "  return variantNull();",
        "}",
        "function $variantDeepEquals(left: Variant, right: Variant, recursionCount: number): boolean {",
        "  if (recursionCount > 1024) return true;",
        "  if (left.kind === \"array\" && right.kind === \"array\") {",
        "    if (left.value.size() !== right.value.size()) return false;",
        "    for (let index = 0; index < left.value.size(); index += 1) {",
        "      if (!$elementDeepEquals(left.value.get(index), right.value.get(index), recursionCount + 1)) return false;",
        "    }",
        "    return true;",
        "  }",
        "  if (left.kind === \"dict\" && right.kind === \"dict\") {",
        "    return $dictRecursiveEqual(left.value, right.value, recursionCount + 1);",
        "  }",
        "  const leftMeta = left as never as { $scriptNull?: boolean; $variantType?: string };",
        "  const rightMeta = right as never as { $scriptNull?: boolean; $variantType?: string };",
        "  const leftNull = left.kind === \"null\" || leftMeta.$scriptNull === true;",
        "  const rightNull = right.kind === \"null\" || rightMeta.$scriptNull === true;",
        "  if (leftNull || rightNull) return leftNull && rightNull;",
        "  if (leftMeta.$variantType !== undefined || rightMeta.$variantType !== undefined) {",
        "    return $variantEqualsValue(left, right);",
        "  }",
        "  if (left.kind !== right.kind) return false;",
        "  return $variantEqualsValue(left, right);",
        "}",
        "function $elementDeepEquals(left: GdElement, right: GdElement, recursionCount: number): boolean {",
        "  if (left === right) return true;",
        "  if (left instanceof GdArray && right instanceof GdArray) {",
        "    if (left.size() !== right.size()) return false;",
        "    for (let index = 0; index < left.size(); index += 1) {",
        "      if (!$elementDeepEquals(left.get(index), right.get(index), recursionCount + 1)) return false;",
        "    }",
        "    return true;",
        "  }",
        "  if (left instanceof GdDict && right instanceof GdDict) {",
        "    return $dictRecursiveEqual(left, right, recursionCount + 1);",
        "  }",
        "  if (recursionCount > 1024) return true;",
        "  return $variantDeepEquals($asVariantElement(left), $asVariantElement(right), recursionCount);",
        "}",
        "function $dictRecursiveEqual(left: GdDict, right: GdDict, recursionCount: number): boolean {",
        "  if (recursionCount > 1024) return true;",
        "  if (left.size() !== right.size()) return false;",
        "  for (const key of left.keys()) {",
        "    if (!right.has(key)) return false;",
        "    if (!$variantDeepEquals($asVariantElement(left.get(key)), $asVariantElement(right.get(key)), recursionCount + 1)) return false;",
        "  }",
        "  return true;",
        "}",
        "",
      ]
    : [];
  const dictDeepCopyHelper = sets.dictDeepCopyHelper
    ? [
        "function $copyValueDeep(value: GdElement): GdElement {",
        "  if (value instanceof GdArray) {",
        "    return new GdArray(value.values().map((item) => $copyValueDeep(item)), value.elementKind);",
        "  }",
        "  if (value instanceof GdDict) return $copyDictDeep(value);",
        "  if (value !== null && typeof value === \"object\" && \"kind\" in value) {",
        "    const $variant = value as never as Variant;",
        "    if ($variant.kind === \"array\") {",
        "      return { kind: \"array\", value: new GdArray($variant.value.values().map((item) => $copyValueDeep(item)), $variant.value.elementKind) };",
        "    }",
        "    if ($variant.kind === \"dict\") {",
        "      return { kind: \"dict\", value: $copyDictDeep($variant.value) };",
        "    }",
        "  }",
        "  return value;",
        "}",
        "function $copyDictDeep(dict: GdDict): GdDict {",
        "  const $result = new GdDict(dict.keys().map((key) => [key, $copyValueDeep(dict.get(key))] as const), dict.valueKind);",
        "  const $sourceMeta = dict as never as { $keyTyping?: string; $valueTyping?: string };",
        "  const $targetMeta = $result as never as { $keyTyping?: string; $valueTyping?: string };",
        "  if ($sourceMeta.$keyTyping !== undefined) $targetMeta.$keyTyping = $sourceMeta.$keyTyping;",
        "  if ($sourceMeta.$valueTyping !== undefined) $targetMeta.$valueTyping = $sourceMeta.$valueTyping;",
        "  return $result;",
        "}",
        "",
      ]
    : [];
  const variantOrderHelper = sets.variantOrderHelper
    ? [
        "function $variantOrder(left: Variant, right: Variant): number {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"string\" && right.kind === \"string\") {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"bool\" && right.kind === \"bool\") {",
        "    return left.value === right.value ? 0 : left.value ? 1 : -1;",
        "  }",
        "  if (left.kind === \"null\" && right.kind === \"null\") return 0;",
        "  const $leftRid = (left as never as { $variantType?: string; $rid?: number });",
        "  const $rightRid = (right as never as { $variantType?: string; $rid?: number });",
        "  if ($leftRid.$variantType === \"rid\" && $rightRid.$variantType === \"rid\" && $leftRid.$rid !== undefined && $rightRid.$rid !== undefined) { const $a = BigInt.asUintN(64, BigInt(Math.trunc($leftRid.$rid))); const $b = BigInt.asUintN(64, BigInt(Math.trunc($rightRid.$rid))); return $a < $b ? -1 : $a > $b ? 1 : 0; }",
        "  throw new Error(\"Cannot compare Variants of different types\");",
        "}",
        "",
      ]
    : [];
  const variantIsTypedArrayHelper = sets.variantIsTypedArrayHelper
    ? [
        "function $variantIsTypedArray(value: Variant, kind: string): boolean {",
        "  return value.kind === \"array\" && value.value.elementKind === kind;",
        "}",
        "",
      ]
    : [];
  const variantIsTypedDictHelper = sets.variantIsTypedDictHelper
    ? [
        "function $variantIsTypedDict(value: Variant, kind: string): boolean {",
        "  return value.kind === \"dict\" && value.value.valueKind === kind;",
        "}",
        "",
      ]
    : [];
  const includeInvalidCastHelper =
    sets.invalidCastHelper ||
    sets.variantAsArrayHelper ||
    sets.variantAsDictionaryHelper ||
    sets.variantAsStringNameHelper ||
    sets.variantAsNodePathHelper ||
    sets.variantAsIntHelper ||
    sets.variantAsFloatHelper ||
    sets.variantAsStringHelper ||
    sets.variantAsBoolHelper ||
    sets.variantAsMathKinds.size > 0 ||
    sets.variantAsPackedKinds.size > 0;
  const trackCallStack = includeInvalidCastHelper || sets.pushDiagnosticHelper;
  setCallStackTracking(trackCallStack);
  classes = program.classes.flatMap(emitClass);
  functions = program.functions.flatMap((declaration) => emitFunction(declaration));
  const callStackHelper = trackCallStack
    ? [
        "const $gdCallFrames: { name: string; owner: string; line: number }[] = [];",
        "function $gdPushFrame(name: string, owner: string): void {",
        "  $gdCallFrames.push({ name, owner, line: 0 });",
        "}",
        "function $gdPopFrame(): void { $gdCallFrames.pop(); }",
        "function $gdSetLine(line: number): void {",
        "  const $frame = $gdCallFrames[$gdCallFrames.length - 1];",
        "  if ($frame !== undefined) $frame.line = line;",
        "}",
        "",
      ]
    : [];
  const invalidCastHelper = includeInvalidCastHelper
    ? [
        "function $gdInvalidCast(target: string, line: number, fn: string, owner: string): Error {",
        "  const $frames: { name: string; owner: string; line: number }[] = [];",
        "  for (const $frame of $gdCallFrames) {",
        "    $frames.push({ name: $frame.name, owner: $frame.owner, line: $frame.line });",
        "  }",
        "  if ($frames.length === 0) {",
        "    $frames.push({ name: fn, owner, line });",
        "  } else {",
        "    const $top = $frames[$frames.length - 1];",
        "    if ($top !== undefined) {",
        "      $top.name = fn;",
        "      $top.owner = owner;",
        "      $top.line = line;",
        "    }",
        "  }",
        "  const $error = new Error(\"Invalid cast to \" + target);",
        "  const $meta = $error as never as { $gdLine?: number; $gdFunction?: string; $gdOwner?: string; $gdFrames?: { name: string; owner: string; line: number }[] };",
        "  $meta.$gdLine = line;",
        "  $meta.$gdFunction = fn;",
        "  $meta.$gdOwner = owner;",
        "  $meta.$gdFrames = $frames;",
        "  return $error;",
        "}",
        "",
      ]
    : [];
  const pushDiagnosticHelper = sets.pushDiagnosticHelper
    ? [
        "const $gdSourcePath = " + JSON.stringify(sourcePath) + ";",
        "function $gdPushDiagnostic(host: Host, level: string, message: string): void {",
        "  host.eprint(level + \": \" + message);",
        "  const $at = level === \"ERROR\" ? \"push_error (core/variant/variant_utility.cpp:1024)\" : \"push_warning (core/variant/variant_utility.cpp:1034)\";",
        "  host.eprint(\"   at: \" + $at);",
        "  host.eprint(\"   GDScript backtrace (most recent call first):\");",
        "  const $frames: { name: string; owner: string; line: number }[] = [];",
        "  for (const $frame of $gdCallFrames) {",
        "    $frames.push({ name: $frame.name, owner: $frame.owner, line: $frame.line });",
        "  }",
        "  if ($frames.length === 0) $frames.push({ name: \"_initialize\", owner: \"\", line: 1 });",
        "  const $ordered = $frames.slice().reverse();",
        "  for (let $i = 0; $i < $ordered.length; $i += 1) {",
        "    const $frame = $ordered[$i];",
        "    if ($frame === undefined) continue;",
        "    const $line = $frame.line > 0 ? $frame.line : 1;",
        "    host.eprint(\"       [\" + String($i) + \"] \" + $frame.name + \" (\" + $gdSourcePath + \":\" + String($line) + \")\");",
        "  }",
        "}",
        "function $gdPushError(host: Host, message: string): void { $gdPushDiagnostic(host, \"ERROR\", message); }",
        "function $gdPushWarning(host: Host, message: string): void { $gdPushDiagnostic(host, \"WARNING\", message); }",
        "",
      ]
    : [];
  const variantAsArrayHelper = sets.variantAsArrayHelper
    ? [
        "function $variantAsArray(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): GdArray {",
        "  if (value.kind === \"array\") return value.value;",
        "  throw $gdInvalidCast(\"Array\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const variantAsDictionaryHelper = sets.variantAsDictionaryHelper
    ? [
        "function $variantAsDictionary(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): GdDict {",
        "  if (value.kind === \"dict\") return value.value;",
        "  throw $gdInvalidCast(\"Dictionary\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const variantTypeCodeHelper = sets.variantTypeCodeHelper
    ? [
        "function $variantTypeCode(value: Variant): number {",
        "  const custom = (value as never as { $typeCode?: number }).$typeCode;",
        "  if (custom !== undefined) return custom;",
        "  if (value.kind === \"string\") {",
        "    const stringKind = (value as never as { readonly $stringKind?: string }).$stringKind;",
        "    if (stringKind === \"stringName\") return 21;",
        "    if (stringKind === \"nodePath\") return 22;",
        "  }",
        "  return variantTypeCode(value);",
        "}",
        "",
      ]
    : [];
  const typedScriptHelper = sets.typedScriptHelper
    ? [
        "const $typedScripts = new Map<string, Variant>();",
        "function $typedScriptValue(name: string, isNull: boolean): Variant {",
        "  let value = $typedScripts.get(name);",
        "  if (value === undefined) {",
        "    value = (isNull",
        "      ? { kind: \"json\", printValue: \"<Object#null>\", jsonValue: \"null\", rawValue: null, $typeCode: 24, $scriptNull: true }",
        "      : { kind: \"json\", printValue: \"():<GDScript>\", jsonValue: \"null\", rawValue: null, $typeCode: 24 }",
        "    ) as never as Variant;",
        "    $typedScripts.set(name, value);",
        "  }",
        "  return value;",
        "}",
        "",
      ]
    : [];
  const variantAsStringNameHelper = sets.variantAsStringNameHelper
    ? [
        "function $variantAsStringName(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): string {",
        "  if (value.kind === \"string\") return value.value;",
        "  throw $gdInvalidCast(\"StringName\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const variantAsNodePathHelper = sets.variantAsNodePathHelper
    ? [
        "function $variantAsNodePath(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): string {",
        "  if (value.kind === \"string\") return value.value;",
        "  throw $gdInvalidCast(\"NodePath\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const boxDictKeyHelper = sets.boxDictKeyHelper
    ? [
        "function $boxDictKey(key: number | string): Variant {",
        "  return typeof key === \"string\" ? variantString(key) : variantInt(key);",
        "}",
        "",
      ]
    : [];
  const packedDictKeyHelpers = sets.packedDictKeyHelper
    ? [
        "const $packedDictKeyCache = new Map<string, object>();",
        "function $packedDictKey(value: object, kind: string): never {",
        "  const $print = (value as never as { toPrintString(): string }).toPrintString();",
        "  const $id = kind + \":\" + $print;",
        "  let $key = $packedDictKeyCache.get($id);",
        "  if ($key === undefined) {",
        "    $key = { $packedKind: kind, $packedValue: value, toString: () => $print } as never as object;",
        "    $packedDictKeyCache.set($id, $key);",
        "  }",
        "  return $key as never;",
        "}",
        "function $packedDictKeyValue(key: never): object {",
        "  const $meta = key as never as { $packedValue?: object };",
        "  return $meta.$packedValue ?? (key as never as object);",
        "}",
        "function $packedDictKeyVariant(key: never): Variant {",
        "  const $meta = key as never as { $packedKind?: string; $packedValue?: object };",
        "  if ($meta.$packedKind === undefined || $meta.$packedValue === undefined) throw new Error(\"Invalid packed Dictionary key\");",
        "  return ({ kind: \"packed\", packedKind: $meta.$packedKind, value: $meta.$packedValue } as never);",
        "}",
        "",
      ]
    : [];
  const untypedDictKeyHelpers = sets.untypedDictKeyHelpers
    ? [
        "const $untypedDictKeyCache = new Map<string, object>();",
        "const $untypedDictObjectKeyCache = new Map<object, object>();",
        "function $untypedDictIntern(id: string, value: Variant, printText: string): never {",
        "  let $key = $untypedDictKeyCache.get(id);",
        "  if ($key === undefined) {",
        "    $key = { $variant: value, toString: () => printText } as never as object;",
        "    $untypedDictKeyCache.set(id, $key);",
        "  }",
        "  return $key as never;",
        "}",
        "function $untypedDictObjectIntern(objectKey: object, value: Variant, printText: string): never {",
        "  let $key = $untypedDictObjectKeyCache.get(objectKey);",
        "  if ($key === undefined) {",
        "    $key = { $variant: value, toString: () => printText } as never as object;",
        "    $untypedDictObjectKeyCache.set(objectKey, $key);",
        "  }",
        "  return $key as never;",
        "}",
        "function $untypedDictKey(raw: object | number | string | boolean | null | undefined): never {",
        "  if (typeof raw === \"number\") return raw as never;",
        "  if (typeof raw === \"string\") return raw as never;",
        "  if (typeof raw === \"boolean\") return raw as never;",
        "  if (raw === null || raw === undefined) return $untypedDictIntern(\"null\", variantNull(), \"<null>\");",
        "  const $value = raw as never as Variant;",
        "  if ($value.kind === \"int\") return $value.value as never;",
        "  if ($value.kind === \"string\") return $value.value as never;",
        "  if ($value.kind === \"bool\") return $value.value as never;",
        "  if ($value.kind === \"float\") return $untypedDictIntern(\"f:\" + String($value.value), $value, gdFormatFloat($value.value));",
        "  if ($value.kind === \"null\") return $untypedDictIntern(\"null\", $value, \"<null>\");",
        "  if ($value.kind === \"vector2\") { const $v = $value.value; return $untypedDictIntern(\"vector2:\" + String($v.x) + \",\" + String($v.y), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector2i\") { const $v = $value.value; return $untypedDictIntern(\"vector2i:\" + String($v.x) + \",\" + String($v.y), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector3\") { const $v = $value.value; return $untypedDictIntern(\"vector3:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector3i\") { const $v = $value.value; return $untypedDictIntern(\"vector3i:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector4\") { const $v = $value.value; return $untypedDictIntern(\"vector4:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z) + \",\" + String($v.w), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"vector4i\") { const $v = $value.value; return $untypedDictIntern(\"vector4i:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z) + \",\" + String($v.w), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"rect2\" || $value.kind === \"rect2i\") { const $v = $value.value; const $p = $v.getPosition(); const $s = $v.getSize(); return $untypedDictIntern($value.kind + \":\" + String($p.x) + \",\" + String($p.y) + \",\" + String($s.x) + \",\" + String($s.y), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"color\") { const $v = $value.value; return $untypedDictIntern(\"color:\" + String($v.r) + \",\" + String($v.g) + \",\" + String($v.b) + \",\" + String($v.a), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"plane\") { const $v = $value.value; return $untypedDictIntern(\"plane:\" + String($v.normal.x) + \",\" + String($v.normal.y) + \",\" + String($v.normal.z) + \",\" + String($v.d), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"quaternion\") { const $v = $value.value; return $untypedDictIntern(\"quaternion:\" + String($v.x) + \",\" + String($v.y) + \",\" + String($v.z) + \",\" + String($v.w), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"packed\") { const $v = $value.value; return $untypedDictIntern(\"packed:\" + $value.packedKind + \":\" + $v.toPrintString(), $value, $v.toPrintString()); }",
        "  if ($value.kind === \"json\") {",
        "    const $meta = $value as never as { $variantType?: string; $transform2d?: { x: { x: number; y: number }; y: { x: number; y: number }; origin: { x: number; y: number }; toPrintString(): string }; $mathValue?: { toKeyString(): string; toPrintString(): string }; $object?: object; $callable?: object; $signal?: object };",
        "    if ($meta.$variantType === \"transform2d\" && $meta.$transform2d !== undefined) { const $t = $meta.$transform2d; return $untypedDictIntern(\"transform2d:\" + String($t.x.x) + \",\" + String($t.x.y) + \",\" + String($t.y.x) + \",\" + String($t.y.y) + \",\" + String($t.origin.x) + \",\" + String($t.origin.y), $value, $t.toPrintString()); }",
        "    if (($meta.$variantType === \"transform3d\" || $meta.$variantType === \"basis\" || $meta.$variantType === \"aabb\" || $meta.$variantType === \"projection\") && $meta.$mathValue !== undefined) { return $untypedDictIntern($meta.$variantType + \":\" + $meta.$mathValue.toKeyString(), $value, $meta.$mathValue.toPrintString()); }",
        "    if ($meta.$variantType === \"object\" && $meta.$object !== undefined) { const $o = $meta.$object; return $untypedDictObjectIntern($o, $value, $formatGodotObject($o)); }",
        "    if ($meta.$variantType === \"callable\" && $meta.$callable !== undefined) { const $fn = $meta.$callable; const $name = ($fn as never as { $gdName?: string }).$gdName; return $untypedDictObjectIntern($fn, $value, ($name === undefined ? \"<anonymous lambda>\" : $name) + \"(lambda)\"); }",
        "    if ($meta.$variantType === \"signal\" && $meta.$signal !== undefined) { const $sig = $meta.$signal; const $name = ($sig as never as { $name?: string }).$name ?? \"\"; return $untypedDictObjectIntern($sig, $value, \"[signal]\" + $name); }",
        "  }",
        "  throw new Error(\"Unsupported Dictionary key type\");",
        "}",
        "",
      ]
    : [];
  const untypedDictBoxKeyHelper = sets.untypedDictBoxKeyHelper
    ? [
        "function $boxUntypedDictKey(raw: object | number | string | boolean | null | undefined): Variant {",
        "  if (typeof raw === \"number\") return variantInt(raw);",
        "  if (typeof raw === \"string\") return variantString(raw);",
        "  if (typeof raw === \"boolean\") return variantBool(raw);",
        "  if (raw !== null && raw !== undefined && typeof raw === \"object\") {",
        "    const $meta = raw as never as { $variant?: Variant };",
        "    if ($meta.$variant !== undefined) return $meta.$variant;",
        "  }",
        "  return variantNull();",
        "}",
        "",
      ]
    : [];
  const variantMemberUnwrapHelper = variantMemberUnwrap
    ? [
        "function $variantUnwrapRaw(value: object | number | string | boolean | null | undefined): object | number | string | boolean | null {",
        "  if (value === null || value === undefined) return null;",
        "  if (typeof value !== \"object\") return value;",
        "  const $meta = value as never as { kind?: string; value?: object | number | string | boolean | null; $variantType?: string; $transform2d?: object; $mathValue?: object; $object?: object; $callable?: object; $signal?: object };",
        "  if ($meta.kind === undefined) return value;",
        "  if ($meta.kind === \"json\") {",
        "    if ($meta.$variantType === \"transform2d\") return $meta.$transform2d ?? null;",
        "    if ($meta.$variantType === \"object\") return $meta.$object ?? null;",
        "    if ($meta.$variantType === \"callable\") return $meta.$callable ?? null;",
        "    if ($meta.$variantType === \"signal\") return $meta.$signal ?? null;",
        "    if ($meta.$variantType === \"transform3d\" || $meta.$variantType === \"basis\" || $meta.$variantType === \"aabb\" || $meta.$variantType === \"projection\") return $meta.$mathValue ?? null;",
        "    return null;",
        "  }",
        "  if ($meta.kind === \"null\") return null;",
        "  if ($meta.kind === \"int\" || $meta.kind === \"float\" || $meta.kind === \"string\" || $meta.kind === \"bool\" || $meta.kind === \"vector2\" || $meta.kind === \"vector2i\" || $meta.kind === \"vector3\" || $meta.kind === \"vector3i\" || $meta.kind === \"vector4\" || $meta.kind === \"vector4i\" || $meta.kind === \"rect2\" || $meta.kind === \"rect2i\" || $meta.kind === \"color\" || $meta.kind === \"plane\" || $meta.kind === \"quaternion\" || $meta.kind === \"packed\" || $meta.kind === \"array\" || $meta.kind === \"dict\") return $meta.value ?? null;",
        "  return value;",
        "}",
        "",
      ]
    : [];
  const variantMemberBoxHelper = variantMemberBox
    ? [
        "function $variantBoxRaw(raw: object | number | string | boolean | null | undefined): Variant {",
        "  if (raw === null || raw === undefined) return variantNull();",
        "  if (typeof raw === \"number\") return Number.isInteger(raw) ? variantInt(raw) : variantFloat(raw);",
        "  if (typeof raw === \"string\") return variantString(raw);",
        "  if (typeof raw === \"boolean\") return variantBool(raw);",
        "  if (typeof raw === \"function\") {",
        "    const $fnName = (raw as never as { $gdName?: string }).$gdName;",
        "    return ({ kind: \"json\", printValue: ($fnName === undefined ? \"<anonymous lambda>\" : $fnName) + \"(lambda)\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25, $callable: raw } as never);",
        "  }",
        "  const $wrapperKind = (raw as never as { kind?: string }).kind;",
        "  if ($wrapperKind !== undefined) return raw as never as Variant;",
        "  if (raw instanceof GdArray) return ({ kind: \"array\", value: raw } as never as Variant);",
        "  if (raw instanceof GdDict) return ({ kind: \"dict\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector2) return ({ kind: \"vector2\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector2i) return ({ kind: \"vector2i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector3) return ({ kind: \"vector3\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector3i) return ({ kind: \"vector3i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector4) return ({ kind: \"vector4\", value: raw } as never as Variant);",
        "  if (raw instanceof GdVector4i) return ({ kind: \"vector4i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdRect2) return ({ kind: \"rect2\", value: raw } as never as Variant);",
        "  if (raw instanceof GdRect2i) return ({ kind: \"rect2i\", value: raw } as never as Variant);",
        "  if (raw instanceof GdColor) return ({ kind: \"color\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPlane) return ({ kind: \"plane\", value: raw } as never as Variant);",
        "  if (raw instanceof GdQuaternion) return ({ kind: \"quaternion\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedByteArray) return ({ kind: \"packed\", packedKind: \"byte\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedInt32Array) return ({ kind: \"packed\", packedKind: \"int32\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedInt64Array) return ({ kind: \"packed\", packedKind: \"int64\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedFloat32Array) return ({ kind: \"packed\", packedKind: \"float32\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedFloat64Array) return ({ kind: \"packed\", packedKind: \"float64\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedStringArray) return ({ kind: \"packed\", packedKind: \"string\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedVector2Array) return ({ kind: \"packed\", packedKind: \"vector2\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedVector3Array) return ({ kind: \"packed\", packedKind: \"vector3\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedVector4Array) return ({ kind: \"packed\", packedKind: \"vector4\", value: raw } as never as Variant);",
        "  if (raw instanceof GdPackedColorArray) return ({ kind: \"packed\", packedKind: \"color\", value: raw } as never as Variant);",
        "  const $custom = raw as never as { toPrintString?: () => string; toKeyString?: () => string; determinant?: () => number; origin?: object; basis?: object; position?: object; size?: object; x?: object; y?: object; z?: object; w?: object };",
        "  if (typeof $custom.toPrintString === \"function\") {",
        "    const $print = $custom.toPrintString();",
        "    if ($custom.basis !== undefined && $custom.origin !== undefined && typeof $custom.toKeyString === \"function\") return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"transform3d\", $typeCode: 18, $mathValue: raw } as never as Variant);",
        "    if ($custom.origin !== undefined && $custom.x !== undefined && $custom.y !== undefined && $custom.basis === undefined) return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"transform2d\", $typeCode: 11, $transform2d: raw } as never as Variant);",
        "    if ($custom.position !== undefined && $custom.size !== undefined) return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"aabb\", $typeCode: 16, $mathValue: raw } as never as Variant);",
        "    if ($custom.x !== undefined && $custom.y !== undefined && $custom.z !== undefined && $custom.w !== undefined) return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"projection\", $typeCode: 19, $mathValue: raw } as never as Variant);",
        "    if ($custom.x !== undefined && $custom.y !== undefined && $custom.z !== undefined && typeof $custom.determinant === \"function\") return ({ kind: \"json\", printValue: $print, jsonValue: \"null\", rawValue: null, $variantType: \"basis\", $typeCode: 17, $mathValue: raw } as never as Variant);",
        "  }",
        "  return ({ kind: \"json\", printValue: $formatGodotObject(raw as object), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: raw } as never as Variant);",
        "}",
        "",
      ]
    : [];
  const variantMemberReadHelper = sets.variantMemberReadHelper
    ? [
        "function $variantMemberRead(receiver: Variant, name: string): Variant {",
        "  if (receiver.kind === \"vector2\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); }",
        "  if (receiver.kind === \"vector3\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); if (name === \"z\") return variantFloat($v.z); }",
        "  if (receiver.kind === \"vector4\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); if (name === \"z\") return variantFloat($v.z); if (name === \"w\") return variantFloat($v.w); }",
        "  if (receiver.kind === \"vector2i\") { const $v = receiver.value; if (name === \"x\") return variantInt($v.x); if (name === \"y\") return variantInt($v.y); }",
        "  if (receiver.kind === \"vector3i\") { const $v = receiver.value; if (name === \"x\") return variantInt($v.x); if (name === \"y\") return variantInt($v.y); if (name === \"z\") return variantInt($v.z); }",
        "  if (receiver.kind === \"vector4i\") { const $v = receiver.value; if (name === \"x\") return variantInt($v.x); if (name === \"y\") return variantInt($v.y); if (name === \"z\") return variantInt($v.z); if (name === \"w\") return variantInt($v.w); }",
        "  if (receiver.kind === \"color\") { const $v = receiver.value; if (name === \"r\") return variantFloat($v.r); if (name === \"g\") return variantFloat($v.g); if (name === \"b\") return variantFloat($v.b); if (name === \"a\") return variantFloat($v.a); }",
        "  if (receiver.kind === \"plane\") { const $v = receiver.value; if (name === \"normal\") return ({ kind: \"vector3\", value: $v.normal } as never as Variant); if (name === \"d\") return variantFloat($v.d); }",
        "  if (receiver.kind === \"quaternion\") { const $v = receiver.value; if (name === \"x\") return variantFloat($v.x); if (name === \"y\") return variantFloat($v.y); if (name === \"z\") return variantFloat($v.z); if (name === \"w\") return variantFloat($v.w); }",
        "  if (receiver.kind === \"rect2\") { const $v = receiver.value; if (name === \"position\") return ({ kind: \"vector2\", value: $v.getPosition() } as never as Variant); if (name === \"size\") return ({ kind: \"vector2\", value: $v.getSize() } as never as Variant); if (name === \"end\") return ({ kind: \"vector2\", value: $v.getEnd() } as never as Variant); }",
        "  if (receiver.kind === \"rect2i\") { const $v = receiver.value; if (name === \"position\") return ({ kind: \"vector2i\", value: $v.getPosition() } as never as Variant); if (name === \"size\") return ({ kind: \"vector2i\", value: $v.getSize() } as never as Variant); if (name === \"end\") return ({ kind: \"vector2i\", value: $v.getEnd() } as never as Variant); }",
        "  if (receiver.kind === \"json\") {",
        "    const $meta = receiver as never as { $variantType?: string; $transform2d?: { x: object; y: object; origin: object }; $mathValue?: { x?: object; y?: object; z?: object; w?: object; position?: object; size?: object; basis?: object; origin?: object }; $object?: object };",
        "    if ($meta.$variantType === \"transform2d\" && $meta.$transform2d !== undefined) { const $t = $meta.$transform2d; if (name === \"x\") return ({ kind: \"vector2\", value: $t.x } as never as Variant); if (name === \"y\") return ({ kind: \"vector2\", value: $t.y } as never as Variant); if (name === \"origin\") return ({ kind: \"vector2\", value: $t.origin } as never as Variant); }",
        "    if ($meta.$variantType === \"basis\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"x\" && $m.x !== undefined) return ({ kind: \"vector3\", value: $m.x } as never as Variant); if (name === \"y\" && $m.y !== undefined) return ({ kind: \"vector3\", value: $m.y } as never as Variant); if (name === \"z\" && $m.z !== undefined) return ({ kind: \"vector3\", value: $m.z } as never as Variant); }",
        "    if ($meta.$variantType === \"transform3d\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"basis\" && $m.basis !== undefined) return ({ kind: \"json\", printValue: ($m.basis as never as { toPrintString(): string }).toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"basis\", $typeCode: 17, $mathValue: $m.basis } as never as Variant); if (name === \"origin\" && $m.origin !== undefined) return ({ kind: \"vector3\", value: $m.origin } as never as Variant); }",
        "    if ($meta.$variantType === \"aabb\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"position\" && $m.position !== undefined) return ({ kind: \"vector3\", value: $m.position } as never as Variant); if (name === \"size\" && $m.size !== undefined) return ({ kind: \"vector3\", value: $m.size } as never as Variant); }",
        "    if ($meta.$variantType === \"projection\" && $meta.$mathValue !== undefined) { const $m = $meta.$mathValue; if (name === \"x\" && $m.x !== undefined) return ({ kind: \"vector4\", value: $m.x } as never as Variant); if (name === \"y\" && $m.y !== undefined) return ({ kind: \"vector4\", value: $m.y } as never as Variant); if (name === \"z\" && $m.z !== undefined) return ({ kind: \"vector4\", value: $m.z } as never as Variant); if (name === \"w\" && $m.w !== undefined) return ({ kind: \"vector4\", value: $m.w } as never as Variant); }",
        "    if ($meta.$variantType === \"object\" && $meta.$object !== undefined) { const $obj = $meta.$object as never as { [key: string]: object | number | string | boolean | null | undefined }; return $variantBoxRaw($obj[name]); }",
        "  }",
        "  throw new Error(\"Invalid member '\" + name + \"' on Variant\");",
        "}",
        "",
      ]
    : [];
  const variantMemberWriteHelper = sets.variantMemberWriteHelper
    ? [
        "function $variantMemberWrite(receiver: Variant, name: string, value: Variant): void {",
        "  const $raw = $variantUnwrapRaw(value);",
        "  if (receiver.kind === \"vector2\" || receiver.kind === \"vector3\" || receiver.kind === \"vector4\" || receiver.kind === \"vector2i\" || receiver.kind === \"vector3i\" || receiver.kind === \"vector4i\" || receiver.kind === \"color\" || receiver.kind === \"quaternion\" || receiver.kind === \"plane\") {",
        "    const $target = receiver.value as never as { [key: string]: object | number | string | boolean | null | undefined };",
        "    $target[name] = $raw;",
        "    return;",
        "  }",
        "  if (receiver.kind === \"rect2\" || receiver.kind === \"rect2i\") {",
        "    const $target = receiver.value as never as { setPosition(value: never): void; setSize(value: never): void; setEnd(value: never): void };",
        "    if (name === \"position\") { $target.setPosition($raw as never); return; }",
        "    if (name === \"size\") { $target.setSize($raw as never); return; }",
        "    if (name === \"end\") { $target.setEnd($raw as never); return; }",
        "  }",
        "  if (receiver.kind === \"json\") {",
        "    const $meta = receiver as never as { $transform2d?: object; $mathValue?: object; $object?: object };",
        "    if ($meta.$transform2d !== undefined) { const $target = $meta.$transform2d as never as { [key: string]: object | number | string | boolean | null | undefined }; $target[name] = $raw; return; }",
        "    if ($meta.$mathValue !== undefined) { const $target = $meta.$mathValue as never as { [key: string]: object | number | string | boolean | null | undefined }; $target[name] = $raw; return; }",
        "    if ($meta.$object !== undefined) { const $target = $meta.$object as never as { [key: string]: object | number | string | boolean | null | undefined }; const $setter = ($target as never as { $gdSetProperty?: (name: string, value: object | number | string | boolean | null | undefined) => void }).$gdSetProperty; if (typeof $setter === \"function\") { $setter.call($target, name, $raw); return; } const $current = $target[name]; if ($current !== null && $current !== undefined && typeof $current === \"object\" && \"kind\" in $current) { $target[name] = value as never; } else { $target[name] = $raw; } return; }",
        "  }",
        "  throw new Error(\"Cannot assign member '\" + name + \"' on Variant\");",
        "}",
        "",
      ]
    : [];
  const variantMemberCallHelper = sets.variantMemberCallHelper
    ? [
        "function $variantCamelName(name: string): string {",
        "  if (!name.includes(\"_\")) return name;",
        "  const $parts = name.split(\"_\");",
        "  let $out = $parts[0] ?? \"\";",
        "  for (let $i = 1; $i < $parts.length; $i += 1) { const $part = $parts[$i] ?? \"\"; if ($part.length > 0) $out += $part.charAt(0).toUpperCase() + $part.slice(1); }",
        "  return $out;",
        "}",
        "function $typingCode(spec: string | undefined): number {",
        "  if (spec === undefined || spec === \"\" || spec === \"Variant\") return 0;",
        "  if (spec === \"int\") return 2;",
        "  if (spec === \"float\") return 3;",
        "  if (spec === \"String\") return 4;",
        "  if (spec === \"bool\") return 1;",
        "  if (spec === \"null\") return 0;",
        "  if (spec === \"StringName\") return 21;",
        "  if (spec === \"NodePath\") return 22;",
        "  if (spec === \"Callable\") return 25;",
        "  if (spec === \"Signal\") return 26;",
        "  if (spec === \"RID\") return 23;",
        "  if (spec.startsWith(\"Array<\")) return 28;",
        "  if (spec.startsWith(\"Dictionary<\")) return 27;",
        "  if (spec.startsWith(\"class:\") || spec === \"FileAccess\" || spec === \"DirAccess\") return 24;",
        "  if (spec.startsWith(\"math:\")) { const $k = spec.slice(5); if ($k === \"vector2\") return 5; if ($k === \"vector2i\") return 6; if ($k === \"rect2\") return 7; if ($k === \"rect2i\") return 8; if ($k === \"vector3\") return 9; if ($k === \"vector3i\") return 10; if ($k === \"transform2d\") return 11; if ($k === \"vector4\") return 12; if ($k === \"vector4i\") return 13; if ($k === \"plane\") return 14; if ($k === \"quaternion\") return 15; if ($k === \"aabb\") return 16; if ($k === \"basis\") return 17; if ($k === \"transform3d\") return 18; if ($k === \"projection\") return 19; if ($k === \"color\") return 20; return 0; }",
        "  if (spec.startsWith(\"packed:\")) { const $k = spec.slice(7); if ($k === \"byte\") return 29; if ($k === \"int32\") return 30; if ($k === \"int64\") return 31; if ($k === \"float32\") return 32; if ($k === \"float64\") return 33; if ($k === \"string\") return 34; if ($k === \"vector2\") return 35; if ($k === \"vector3\") return 36; if ($k === \"color\") return 37; if ($k === \"vector4\") return 38; return 0; }",
        "  return 0;",
        "}",
        "function $variantCallBool(callback: (...a: never[]) => object | number | string | boolean | null | undefined, ...cbArgs: never[]): boolean {",
        "  return Boolean($variantUnwrapRaw(callback(...cbArgs) as never));",
        "}",
        "function $copyArrayTyping(source: GdArray, target: GdArray): GdArray {",
        "  const $meta = source as never as { $elementTyping?: string };",
        "  if ($meta.$elementTyping !== undefined) (target as never as { $elementTyping?: string }).$elementTyping = $meta.$elementTyping;",
        "  return target;",
        "}",
        "function $variantValueEquals(left: object | number | string | boolean | null | undefined, right: object | number | string | boolean | null | undefined): boolean {",
        "  const $l = $variantUnwrapRaw(left);",
        "  const $r = $variantUnwrapRaw(right);",
        "  if ($l === $r) return true;",
        "  if ($l === null || $l === undefined || $r === null || $r === undefined) return false;",
        "  if (typeof $l === \"object\" && typeof $r === \"object\") {",
        "    const $equals = ($l as never as { equals?: (other: never) => boolean }).equals;",
        "    if (typeof $equals === \"function\") return Boolean($equals.call($l, $r as never));",
        "  }",
        "  return false;",
        "}",
        "function $variantValueCompare(left: object | number | string | boolean | null | undefined, right: object | number | string | boolean | null | undefined): number | undefined {",
        "  const $l = $variantUnwrapRaw(left);",
        "  const $r = $variantUnwrapRaw(right);",
        "  if (typeof $l === \"number\" && typeof $r === \"number\") return $l < $r ? -1 : $l > $r ? 1 : 0;",
        "  if (typeof $l === \"string\" && typeof $r === \"string\") return $l < $r ? -1 : $l > $r ? 1 : 0;",
        "  if (typeof $l === \"boolean\" && typeof $r === \"boolean\") return $l === $r ? 0 : $l ? 1 : -1;",
        "  if ($l === null && $r === null) return 0;",
        "  return undefined;",
        "}",
        "function $variantMemberCall(host: Host, receiver: Variant, name: string, ...args: (object | number | string | boolean | null | undefined)[]): Variant {",
        "  const $rawArgs = args.map((arg: object | number | string | boolean | null | undefined) => $variantUnwrapRaw(arg));",
        "  const $floatMethods = [\"length\", \"length_squared\", \"lengthSquared\", \"distance_to\", \"distanceTo\", \"distance_squared_to\", \"distanceSquaredTo\", \"dot\", \"angle\", \"angle_to\", \"angleTo\", \"angle_to_point\", \"angleToPoint\", \"determinant\", \"get_volume\", \"getVolume\", \"get_area\", \"getArea\", \"get_luminance\", \"getLuminance\", \"aspect\", \"get_rotation\", \"getRotation\", \"get_skew\", \"getSkew\"];",
        "  const $callMath = (target: object): Variant => {",
        "    const $methods = target as never as { [key: string]: (...a: never[]) => object | number | string | boolean | null | undefined };",
        "    const $camel = $variantCamelName(name);",
        "    const $fn = $methods[$camel];",
        "    if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "    const $invoke = $fn as never as { call(thisArg: object, ...a: never[]): object | number | string | boolean | null | undefined };",
        "    const $result = $invoke.call(target, ...($rawArgs as never[]));",
        "    if (typeof $result === \"number\" && ($floatMethods.includes(name) || $floatMethods.includes($camel))) return variantFloat($result);",
        "    if (typeof $result === \"boolean\") return variantBool($result);",
        "    if (typeof $result === \"string\") return variantString($result);",
        "    if ($result === null || $result === undefined) return variantNull();",
        "    return $variantBoxRaw($result);",
        "  };",
        "  if (receiver.kind === \"json\") {",
        "    const $meta = receiver as never as { $variantType?: string; $object?: object; $transform2d?: object; $mathValue?: object; $signal?: object; $rid?: number };",
        "    if ($meta.$variantType === \"rid\") {",
        "      if (name === \"is_valid\") return variantBool(($meta.$rid ?? 0) !== 0);",
        "      if (name === \"get_id\") return variantInt($meta.$rid ?? 0);",
        "    }",
        "    if ($meta.$variantType === \"callable\" && ($meta as never as { $callable?: object }).$callable !== undefined) {",
        "      const $fn = ($meta as never as { $callable: { $gdName?: string; $gdArity?: number; $gdStandard?: boolean; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null } }).$callable;",
        "      const $wrapCallable = ($bound: object): Variant => ({ kind: \"json\", printValue: \"<anonymous lambda>(lambda)\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25, $callable: $bound } as never as Variant);",
        "      if (name === \"get_method\") return ({ kind: \"string\", value: $fn.$gdName ?? \"<anonymous lambda>\", $stringKind: \"stringName\" } as never as Variant);",
        "      if (name === \"get_argument_count\") return variantInt($fn.$gdArity ?? 0);",
        "      if (name === \"get_object\") { const $obj = $fn.$gdObject; return $obj === undefined || $obj === null ? variantNull() : ({ kind: \"json\", printValue: $formatGodotObject($obj), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $obj } as never as Variant); }",
        "      if (name === \"get_object_id\") return variantInt($godotObjectId($fn.$gdObject));",
        "      if (name === \"get_bound_arguments_count\") return variantInt(($fn.$gdBoundArgs ?? []).length);",
        "      if (name === \"get_unbound_arguments_count\") return variantInt($fn.$gdUnbound ?? 0);",
        "      if (name === \"get_bound_arguments\") return ({ kind: \"array\", value: new GdArray(($fn.$gdBoundArgs ?? []) as never, \"Variant\") } as never as Variant);",
        "      if (name === \"is_null\") return variantBool(false);",
        "      if (name === \"is_valid\") return variantBool(true);",
        "      if (name === \"is_custom\") return variantBool($fn.$gdStandard !== true);",
        "      if (name === \"is_standard\") return variantBool($fn.$gdStandard === true);",
        "      if (name === \"hash\") return variantInt($callableHash($fn as never as object));",
        "      if (name === \"call_deferred\") { const $call = $fn as never as (...a: never[]) => void; const $args = [...($rawArgs as never[])]; $gdDeferCall(() => $call(...$args)); return variantNull(); }",
        "      if (name === \"bindv\") {",
        "        const $values = (($rawArgs[0] as never as GdArray).values() as never[]);",
        "        const $call = $fn as never as (...args: never[]) => object | number | string | boolean | null | undefined;",
        "        const $bound = ((...$args: never[]) => $call(...$args, ...$values)) as never;",
        "        const $meta2 = $bound as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null };",
        "        if ($fn.$gdName !== undefined) $meta2.$gdName = $fn.$gdName;",
        "        if ($fn.$gdStandard === true) $meta2.$gdStandard = true;",
        "        $meta2.$gdArity = Math.max(0, ($fn.$gdArity ?? 0) - $values.length);",
        "        $meta2.$gdBoundArgs = [...($fn.$gdBoundArgs ?? []), ...($values as never as (object | number | string | boolean | null)[])];",
        "        if ($fn.$gdUnbound !== undefined) $meta2.$gdUnbound = $fn.$gdUnbound;",
        "        if ($fn.$gdObject !== undefined) $meta2.$gdObject = $fn.$gdObject;",
        "        return $wrapCallable($bound);",
        "      }",
        "      if (name === \"unbind\") {",
        "        const $n = Math.max(0, Number($rawArgs[0] ?? 0));",
        "        const $call = $fn as never as (...args: never[]) => object | number | string | boolean | null | undefined;",
        "        const $bound = ((...$args: never[]) => $n > 0 ? $call(...$args.slice(0, Math.max(0, $args.length - $n))) : $call(...$args)) as never;",
        "        const $meta2 = $bound as never as { $gdName?: string; $gdStandard?: boolean; $gdArity?: number; $gdBoundArgs?: (object | number | string | boolean | null)[]; $gdUnbound?: number; $gdObject?: object | null };",
        "        if ($fn.$gdName !== undefined) $meta2.$gdName = $fn.$gdName;",
        "        if ($fn.$gdStandard === true) $meta2.$gdStandard = true;",
        "        $meta2.$gdArity = ($fn.$gdArity ?? 0) + $n;",
        "        $meta2.$gdBoundArgs = [...($fn.$gdBoundArgs ?? [])];",
        "        $meta2.$gdUnbound = ($fn.$gdUnbound ?? 0) + $n;",
        "        if ($fn.$gdObject !== undefined) $meta2.$gdObject = $fn.$gdObject;",
        "        return $wrapCallable($bound);",
        "      }",
        "    }",
        "    if ($meta.$variantType === \"signal\" && $meta.$signal !== undefined) {",
        "      const $sig = $meta.$signal as never as { $name?: string; $owner?: object | null; $listeners?: readonly { callback: (...args: never[]) => void; flags: number }[] };",
        "      if (name === \"get_object\") { const $obj = $sig.$owner; return $obj === undefined || $obj === null ? variantNull() : ({ kind: \"json\", printValue: $formatGodotObject($obj), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $obj } as never as Variant); }",
        "      if (name === \"get_object_id\") return variantInt($godotObjectId($sig.$owner));",
        "      if (name === \"get_name\") return ({ kind: \"string\", value: $sig.$name ?? \"\", $stringKind: \"stringName\" } as never as Variant);",
        "      if (name === \"is_null\") return variantBool(false);",
        "      if (name === \"has_connections\") return variantBool(($sig.$listeners ?? []).length > 0);",
        "    }",
        "    if ($meta.$variantType === \"object\" && $meta.$object !== undefined) {",
        "      const $methods = $meta.$object as never as { [key: string]: (host: Host, ...a: never[]) => object | number | string | boolean | null | undefined };",
        "      const $fn = $methods[name];",
        "      if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "      const $invoke = $fn as never as { call(thisArg: object, host: Host, ...a: never[]): object | number | string | boolean | null | undefined };",
        "      return $variantBoxRaw($invoke.call($meta.$object, host, ...($rawArgs as never[])));",
        "    }",
        "    if ($meta.$variantType === \"transform2d\" && $meta.$transform2d !== undefined) return $callMath($meta.$transform2d);",
        "    if (($meta.$variantType === \"transform3d\" || $meta.$variantType === \"basis\" || $meta.$variantType === \"aabb\" || $meta.$variantType === \"projection\") && $meta.$mathValue !== undefined) return $callMath($meta.$mathValue);",
        "  }",
        "  if (receiver.kind === \"vector2\" || receiver.kind === \"vector2i\" || receiver.kind === \"vector3\" || receiver.kind === \"vector3i\" || receiver.kind === \"vector4\" || receiver.kind === \"vector4i\" || receiver.kind === \"rect2\" || receiver.kind === \"rect2i\" || receiver.kind === \"color\" || receiver.kind === \"plane\" || receiver.kind === \"quaternion\") return $callMath(receiver.value as never as object);",
        "  if (receiver.kind === \"array\") {",
        "    if ([\"append\", \"push_back\", \"set\", \"push_front\", \"insert\", \"remove_at\", \"fill\", \"resize\", \"erase\", \"clear\", \"append_array\", \"sort\", \"sort_custom\", \"shuffle\", \"pop_back\", \"pop_front\", \"pop_at\", \"reverse\"].includes(name) && ((receiver.value as never as { $readOnly?: boolean }).$readOnly === true)) return variantNull();",
        "    const $arrayVals = receiver.value.values();",
        "    if (name === \"has\") { for (const $item of $arrayVals) { if ($variantValueEquals($item, $rawArgs[0])) return variantBool(true); } return variantBool(false); }",
        "    if (name === \"count\") { let $n = 0; for (const $item of $arrayVals) { if ($variantValueEquals($item, $rawArgs[0])) $n += 1; } return variantInt($n); }",
        "    if (name === \"erase\") { for (let $i = 0; $i < $arrayVals.length; $i += 1) { if ($variantValueEquals($arrayVals[$i], $rawArgs[0])) { receiver.value.removeAt($i); return variantNull(); } } return variantNull(); }",
        "    if (name === \"find\" || name === \"rfind\") { const $reverse = name === \"rfind\"; const $rawFrom = $rawArgs.length > 1 ? Number($rawArgs[1]) : ($reverse ? -1 : 0); let $start = $reverse ? ($rawFrom < 0 ? $arrayVals.length + $rawFrom : Math.min($rawFrom, $arrayVals.length - 1)) : $rawFrom; if ($start < 0) return variantInt(-1); for (let $i = $start; $reverse ? $i >= 0 : $i < $arrayVals.length; $i += $reverse ? -1 : 1) { if ($variantValueEquals($arrayVals[$i], $rawArgs[0])) return variantInt($i); } return variantInt(-1); }",
        "    if (name === \"bsearch\") { const $value = $rawArgs[0]; const $before = args.length < 2 ? true : Boolean($rawArgs[1]); let $lo = 0; let $hi = $arrayVals.length; while ($lo < $hi) { const $mid = Math.floor(($lo + $hi) / 2); const $cmp = $variantValueCompare($arrayVals[$mid], $value); if ($cmp === undefined) throw new Error(\"Cannot compare values in bsearch\"); if ($before ? $cmp < 0 : $cmp <= 0) $lo = $mid + 1; else $hi = $mid; } return variantInt($lo); }",
        "    if (name === \"sort\") { for (const $left of $arrayVals) { for (const $right of $arrayVals) { if ($variantValueCompare($left, $right) === undefined) return variantNull(); } } const $sorted = $arrayVals.slice(); $sorted.sort(($left, $right) => $variantValueCompare($left, $right) ?? 0); const $arr = receiver.value; $arr.clear(); for (const $item of $sorted) $arr.append($item as never); return variantNull(); }",
        "    if (name === \"min\" || name === \"max\") { if ($arrayVals.length === 0) return variantNull(); const $maximum = name === \"max\"; let $best = $arrayVals[0]; for (let $i = 1; $i < $arrayVals.length; $i += 1) { const $cmp = $variantValueCompare($arrayVals[$i], $best); if ($cmp === undefined) return variantNull(); if ($maximum ? $cmp > 0 : $cmp < 0) $best = $arrayVals[$i]; } return $variantBoxRaw($best as never); }",
        "    if (name === \"pop_at\") {",
        "      const $array = receiver.value;",
        "      const $rawIndex = Number($rawArgs[0] ?? 0);",
        "      const $index = $rawIndex < 0 ? $array.size() + $rawIndex : $rawIndex;",
        "      if ($index < 0 || $index >= $array.size()) return variantNull();",
        "      const $value = $array.get($index);",
        "      $array.removeAt($index);",
        "      return $variantBoxRaw($value as never);",
        "    }",
        "    if (name === \"hash\") {",
        "      const $kind = receiver.value.elementKind === undefined ? \"Variant\" : receiver.value.elementKind;",
        "      return variantInt(gdHashValue(receiver.value, \"array:\" + $kind));",
        "    }",
        "    if (name === \"reverse\") { const $arr = receiver.value; const $vals = $arr.values().slice().reverse(); $arr.clear(); for (const $item of $vals) $arr.append($item as never); return variantNull(); }",
        "    if (name === \"duplicate_deep\") return ({ kind: \"array\", value: $copyArrayTyping(receiver.value, receiver.value.duplicate(true)) } as never as Variant);",
        "    if (name === \"assign\") { const $src = $rawArgs[0]; if (!($src instanceof GdArray)) throw new Error(\"Array.assign expects an Array\"); const $arr = receiver.value; $arr.clear(); for (const $item of $src.values()) $arr.append($item as never); return variantNull(); }",
        "    if (name === \"is_read_only\") return variantBool(((receiver.value as never as { $readOnly?: boolean }).$readOnly === true));",
        "    if (name === \"make_read_only\") { (receiver.value as never as { $readOnly?: boolean }).$readOnly = true; return variantNull(); }",
        "    if (name === \"is_typed\" || name === \"get_typed_builtin\" || name === \"get_typed_class_name\" || name === \"get_typed_script\" || name === \"is_same_typed\") {",
        "      const $metaA = receiver.value as never as { $elementTyping?: string };",
        "      const $spec = $metaA.$elementTyping;",
        "      const $has = $spec !== undefined && $spec !== \"\";",
        "      if (name === \"is_typed\") return variantBool($has);",
        "      if (name === \"get_typed_builtin\") return variantInt($typingCode($spec));",
        "      if (name === \"get_typed_class_name\") return variantString($has && $spec.startsWith(\"class:\") ? $spec.slice(6) : \"\");",
        "      if (name === \"get_typed_script\") return variantNull();",
        "      const $other = $rawArgs[0]; if (!($other instanceof GdArray)) return variantBool(false);",
        "      const $otherSpec = ($other as never as { $elementTyping?: string }).$elementTyping;",
        "      return variantBool(($spec ?? \"\") === ($otherSpec ?? \"\"));",
        "    }",
        "    if (name === \"map\" || name === \"filter\" || name === \"any\" || name === \"all\" || name === \"reduce\" || name === \"find_custom\" || name === \"rfind_custom\" || name === \"sort_custom\" || name === \"bsearch_custom\") {",
        "      const $cb = $rawArgs[0];",
        "      if (name === \"bsearch_custom\") { const $bc = $rawArgs[1]; if (typeof $bc !== \"function\") throw new Error(\"Array.bsearch_custom expects a Callable\"); }",
        "      if (typeof $cb !== \"function\" && name !== \"bsearch_custom\") throw new Error(\"Array.\" + name + \" expects a Callable\");",
        "      const $call = (name === \"bsearch_custom\" ? $rawArgs[1] : $cb) as never as (...cbArgs: never[]) => object | number | string | boolean | null | undefined;",
        "      const $arr = receiver.value;",
        "      const $vals = $arr.values();",
        "      if (name === \"map\") { const $out = $vals.map(($item) => $variantBoxRaw($call($variantBoxRaw($item as never) as never))); return ({ kind: \"array\", value: new GdArray($out as never, \"Variant\") } as never as Variant); }",
        "      if (name === \"filter\") { const $out = $vals.filter(($item) => $variantCallBool($call, $variantBoxRaw($item as never) as never)); return ({ kind: \"array\", value: $copyArrayTyping($arr, new GdArray($out as never, $arr.elementKind)) } as never as Variant); }",
        "      if (name === \"any\") return variantBool($vals.some(($item) => $variantCallBool($call, $variantBoxRaw($item as never) as never)));",
        "      if (name === \"all\") return variantBool($vals.every(($item) => $variantCallBool($call, $variantBoxRaw($item as never) as never)));",
        "      if (name === \"bsearch_custom\") { const $value = $variantBoxRaw($rawArgs[0]); const $before = args.length < 3 ? true : Boolean($rawArgs[2]); let $lo = 0; let $hi = $vals.length; while ($lo < $hi) { const $mid = Math.floor(($lo + $hi) / 2); const $item = $variantBoxRaw(($vals[$mid] ?? null) as never); if ($before) { if ($variantCallBool($call, $item as never, $value as never)) $lo = $mid + 1; else $hi = $mid; } else { if ($variantCallBool($call, $value as never, $item as never)) $hi = $mid; else $lo = $mid + 1; } } return variantInt($lo); }",
        "      if (name === \"find_custom\" || name === \"rfind_custom\") { const $reverse = name === \"rfind_custom\"; const $rawFrom = $rawArgs.length > 1 ? Number($rawArgs[1]) : ($reverse ? -1 : 0); let $start = $reverse ? ($rawFrom < 0 ? $vals.length + $rawFrom : Math.min($rawFrom, $vals.length - 1)) : $rawFrom; if (!$reverse && $start < 0) return variantInt(-1); if ($start < 0) return variantInt(-1); for (let $i = $start; $reverse ? $i >= 0 : $i < $vals.length; $i += $reverse ? -1 : 1) { if ($variantCallBool($call, $variantBoxRaw(($vals[$i] ?? null) as never) as never)) return variantInt($i); } return variantInt(-1); }",
        "      if (name === \"reduce\") { let $acc: Variant; let $start = 0; if (args.length > 1) { $acc = $variantBoxRaw($rawArgs[1]); } else { $acc = $variantBoxRaw(($vals[0] ?? null) as never); $start = 1; } for (let $i = $start; $i < $vals.length; $i += 1) { const $res = $call($acc as never, $variantBoxRaw(($vals[$i] ?? null) as never) as never); $acc = $variantBoxRaw($res); } return $acc; }",
        "      if (name === \"sort_custom\") { const $sorted = $vals.slice(); $sorted.sort(($left, $right) => $variantCallBool($call, $variantBoxRaw($left as never) as never, $variantBoxRaw($right as never) as never) ? -1 : $variantCallBool($call, $variantBoxRaw($right as never) as never, $variantBoxRaw($left as never) as never) ? 1 : 0); $arr.clear(); for (const $item of $sorted) $arr.append($item as never); return variantNull(); }",
        "    }",
        "    const $target = receiver.value as never as object;",
        "    const $methods = $target as never as { [key: string]: (...a: never[]) => object | number | string | boolean | null | undefined };",
        "    const $camel = name === \"push_back\" ? \"append\" : $variantCamelName(name);",
        "    const $fn = $methods[$camel];",
        "    if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "    const $invoke = $fn as never as { call(thisArg: object, ...a: never[]): object | number | string | boolean | null | undefined };",
        "    const $result = $invoke.call($target, ...($rawArgs as never[]));",
        "    if ($result instanceof GdArray) return ({ kind: \"array\", value: $copyArrayTyping(receiver.value, $result) } as never as Variant);",
        "    if (name === \"size\" || name === \"count\" || name === \"rfind\" || name === \"bsearch\" || name === \"bsearch_custom\") return variantInt(Number($result));",
        "    if (typeof $result === \"boolean\") return variantBool($result);",
        "    if ($result === null || $result === undefined) return variantNull();",
        "    return $variantBoxRaw($result);",
        "  }",
        "  if (receiver.kind === \"dict\") {",
        "    if ([\"clear\", \"erase\", \"merge\", \"set\", \"get_or_add\", \"sort\"].includes(name) && ((receiver.value as never as { $readOnly?: boolean }).$readOnly === true)) return variantNull();",
        "    if (name === \"keys\") {",
        "      const $rawKeys = receiver.value.keys() as never as (object | number | string | boolean | null)[];",
        "      return ({ kind: \"array\", value: new GdArray($rawKeys.map((key: object | number | string | boolean | null) => $variantBoxRaw(key)), \"Variant\") } as never as Variant);",
        "    }",
        "    if (name === \"hash\") return variantInt(gdHashValue(receiver.value, \"dict:Variant:Variant\"));",
        "    if (name === \"is_read_only\") return variantBool(((receiver.value as never as { $readOnly?: boolean }).$readOnly === true));",
        "    if (name === \"make_read_only\") { (receiver.value as never as { $readOnly?: boolean }).$readOnly = true; return variantNull(); }",
        "    if (name === \"is_typed\" || name === \"is_typed_key\" || name === \"is_typed_value\" || name === \"get_typed_key_builtin\" || name === \"get_typed_value_builtin\" || name === \"get_typed_key_class_name\" || name === \"get_typed_value_class_name\" || name === \"get_typed_key_script\" || name === \"get_typed_value_script\" || name === \"is_same_typed\" || name === \"is_same_typed_key\" || name === \"is_same_typed_value\") {",
        "      const $metaD = receiver.value as never as { $keyTyping?: string; $valueTyping?: string };",
        "      const $keySpec = $metaD.$keyTyping; const $valueSpec = $metaD.$valueTyping;",
        "      const $hasKey = $keySpec !== undefined && $keySpec !== \"\";",
        "      const $hasValue = $valueSpec !== undefined && $valueSpec !== \"\";",
        "      if (name === \"is_typed\") return variantBool($hasKey || $hasValue);",
        "      if (name === \"is_typed_key\") return variantBool($hasKey);",
        "      if (name === \"is_typed_value\") return variantBool($hasValue);",
        "      if (name === \"get_typed_key_builtin\") return variantInt($typingCode($keySpec));",
        "      if (name === \"get_typed_value_builtin\") return variantInt($typingCode($valueSpec));",
        "      if (name === \"get_typed_key_class_name\" || name === \"get_typed_value_class_name\") { const $spec = name === \"get_typed_key_class_name\" ? $keySpec : $valueSpec; return variantString($spec !== undefined && $spec.startsWith(\"class:\") ? $spec.slice(6) : \"\"); }",
        "      if (name === \"get_typed_key_script\" || name === \"get_typed_value_script\") return variantNull();",
        "      const $other = $rawArgs[0]; if (!($other instanceof GdDict)) return variantBool(false);",
        "      const $otherMeta = $other as never as { $keyTyping?: string; $valueTyping?: string };",
        "      const $otherKey = $otherMeta.$keyTyping; const $otherValue = $otherMeta.$valueTyping;",
        "      if (name === \"is_same_typed_key\") return variantBool(($keySpec ?? \"\") === ($otherKey ?? \"\"));",
        "      if (name === \"is_same_typed_value\") return variantBool(($valueSpec ?? \"\") === ($otherValue ?? \"\"));",
        "      return variantBool(($keySpec ?? \"\") === ($otherKey ?? \"\") && ($valueSpec ?? \"\") === ($otherValue ?? \"\"));",
        "    }",
        "    if (name === \"assign\") { const $src = $rawArgs[0]; if (!($src instanceof GdDict)) throw new Error(\"Dictionary.assign expects a Dictionary\"); const $dst = receiver.value; $dst.clear(); for (const $key of $src.keys()) $dst.set($key, $src.get($key) as never); return variantNull(); }",
        "    if (name === \"sort\") { const $dst = receiver.value; const $entries = $dst.keys().map((key) => [key, $dst.get(key)] as const); $entries.sort((left, right) => { const $a = left[0]; const $b = right[0]; if (typeof $a === \"number\" && typeof $b === \"number\") return Number($a) - Number($b); if (typeof $a === \"string\" && typeof $b === \"string\") return $a < $b ? -1 : $a > $b ? 1 : 0; if (typeof $a === \"boolean\" && typeof $b === \"boolean\") return Number($a) - Number($b); return 0; }); $dst.clear(); for (const [$key, $value] of $entries) $dst.set($key, $value as never); return variantNull(); }",
        "    const $target = receiver.value as never as object;",
        "    const $methods = $target as never as { [key: string]: (...a: never[]) => object | number | string | boolean | null | undefined };",
        "    const $fn = $methods[$variantCamelName(name)];",
        "    if (typeof $fn !== \"function\") throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "    const $invoke = $fn as never as { call(thisArg: object, ...a: never[]): object | number | string | boolean | null | undefined };",
        "    const $result = $invoke.call($target, ...($rawArgs as never[]));",
        "    if (name === \"size\" || name === \"hash\") return variantInt(Number($result));",
        "    if (typeof $result === \"boolean\") return variantBool($result);",
        "    if (typeof $result === \"string\") return variantString($result);",
        "    if ($result === null || $result === undefined) return variantNull();",
        "    return $variantBoxRaw($result);",
        "  }",
        "  if (receiver.kind === \"string\") {",
        "    const $text = receiver.value;",
        "    if (name === \"length\") return variantInt($text.length);",
        "    if (name === \"to_upper\") return variantString(gdStringUpper($text));",
        "    if (name === \"to_lower\") return variantString(gdStringLower($text));",
        "    if (name === \"substr\") { const $start = Number($rawArgs[0] ?? 0); if ($start < 0) return variantString(\"\"); return variantString(gdStringSubstr($text, $start, $rawArgs.length > 1 ? Number($rawArgs[1]) : -1)); }",
        "    if (name === \"replace\") return variantString(gdStringReplace($text, String($rawArgs[0] ?? \"\"), String($rawArgs[1] ?? \"\")));",
        "    if (name === \"find\") { if ($rawArgs.length > 1) return variantInt($text.indexOf(String($rawArgs[0] ?? \"\"), Number($rawArgs[1]))); return variantInt(gdStringFind($text, String($rawArgs[0] ?? \"\"))); }",
        "    if (name === \"rfind\") return variantInt(gdStringRfind($text, String($rawArgs[0] ?? \"\"), $rawArgs.length > 1 ? Number($rawArgs[1]) : -1));",
        "    if (name === \"contains\") return variantBool(gdStringContains($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"begins_with\") return variantBool(gdStringBeginsWith($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"ends_with\") return variantBool(gdStringEndsWith($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"count\") return variantInt(gdStringCount($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0), Number($rawArgs[2] ?? 0)));",
        "    if (name === \"split\") return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray($text.split(String($rawArgs[0] ?? \"\"))) } as never as Variant);",
        "    if (name === \"get_slice\") { const $slice = Number($rawArgs[1] ?? 0); if ($slice < 0) return variantString(\"\"); return variantString(gdStringGetSlice($text, String($rawArgs[0] ?? \"\"), $slice)); }",
        "    if (name === \"get_slice_count\") return variantInt(gdStringGetSliceCount($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"trim_prefix\") return variantString(gdStringTrimPrefix($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"trim_suffix\") return variantString(gdStringTrimSuffix($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"left\") return variantString(gdStringLeft($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"right\") return variantString(gdStringRight($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"lpad\") return variantString(gdStringLpad($text, Number($rawArgs[0] ?? 0), String($rawArgs[1] ?? \" \")));",
        "    if (name === \"rpad\") return variantString(gdStringRpad($text, Number($rawArgs[0] ?? 0), String($rawArgs[1] ?? \" \")));",
        "    if (name === \"strip_edges\") return variantString(gdStringStripEdges($text, Boolean($rawArgs[0] ?? true), Boolean($rawArgs[1] ?? true)));",
        "    if (name === \"lstrip\") return variantString(gdStringLstrip($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"rstrip\") return variantString(gdStringRstrip($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"repeat\") return variantString(gdStringRepeat($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"reverse\") return variantString(gdStringReverse($text));",
        "    if (name === \"to_int\") return variantInt($gdStringToInt($text));",
        "    if (name === \"to_float\") return variantFloat($gdStringToFloat($text));",
        "    if (name === \"is_empty\") return variantBool(gdStringIsEmpty($text));",
        "    if (name === \"to_camel_case\") return variantString(gdStringToCamelCase($text));",
        "    if (name === \"to_pascal_case\") return variantString(gdStringToPascalCase($text));",
        "    if (name === \"to_snake_case\") return variantString(gdStringToSnakeCase($text));",
        "    if (name === \"to_kebab_case\") return variantString(gdStringToKebabCase($text));",
        "    if (name === \"capitalize\") return variantString(gdStringCapitalize($text));",
        "    if (name === \"hash\") { const $stringKind = (receiver as never as { $stringKind?: string }).$stringKind; return variantInt($stringKind === \"nodePath\" ? $gdNodePathHash($text) : gdStringHash($text)); }",
        "    if (name === \"hex_to_int\") return variantInt(gdStringHexToInt($text));",
        "    if (name === \"bin_to_int\") return variantInt(gdStringBinToInt($text));",
        "    if (name === \"is_valid_hex_number\") return variantBool(gdStringIsValidHexNumber($text, Boolean($rawArgs[0] ?? false)));",
        "    if (name === \"is_valid_int\") return variantBool(gdStringIsValidInt($text));",
        "    if (name === \"is_valid_float\") return variantBool(gdStringIsValidFloat($text));",
        "    if (name === \"is_valid_ascii_identifier\" || name === \"is_valid_identifier\") return variantBool(gdStringIsValidAsciiIdentifier($text));",
        "    if (name === \"is_valid_html_color\") return variantBool(gdStringIsValidHtmlColor($text));",
        "    if (name === \"is_valid_unicode_identifier\") return variantBool(gdStringIsValidUnicodeIdentifier($text));",
        "    if (name === \"is_valid_ip_address\") return variantBool(gdStringIsValidIpAddress($text));",
        "    if (name === \"is_valid_filename\") return variantBool(gdStringIsValidFilename($text));",
        "    if (name === \"validate_filename\") return variantString(gdStringValidateFilename($text));",
        "    if (name === \"validate_node_name\") return variantString(gdStringValidateNodeName($text));",
        "    if (name === \"findn\") return variantInt(gdStringFindN($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"rfindn\") return variantInt(gdStringRfindN($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? -1)));",
        "    if (name === \"countn\") return variantInt(gdStringCountN($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0), Number($rawArgs[2] ?? 0)));",
        "    if (name === \"containsn\") return variantBool(gdStringContainsN($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"replacen\") return variantString(gdStringReplaceN($text, String($rawArgs[0] ?? \"\"), String($rawArgs[1] ?? \"\")));",
        "    if (name === \"insert\") return variantString(gdStringInsert($text, Number($rawArgs[0] ?? 0), String($rawArgs[1] ?? \"\")));",
        "    if (name === \"erase\") return variantString(gdStringErase($text, Number($rawArgs[0] ?? 0), Number($rawArgs[1] ?? 1)));",
        "    if (name === \"get_slicec\") return variantString(gdStringGetSliceC($text, Number($rawArgs[0] ?? 0), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"remove_char\") return variantString(gdStringRemoveChar($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"remove_chars\") return variantString(gdStringRemoveChars($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"replace_char\") return variantString(gdStringReplaceChar($text, Number($rawArgs[0] ?? 0), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"replace_chars\") return variantString(gdStringReplaceChars($text, String($rawArgs[0] ?? \"\"), Number($rawArgs[1] ?? 0)));",
        "    if (name === \"unicode_at\") return variantInt(gdStringUnicodeAt($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"uri_encode\") return variantString(gdStringUriEncode($text));",
        "    if (name === \"uri_decode\") return variantString(gdStringUriDecode($text));",
        "    if (name === \"uri_file_decode\") return variantString(gdStringUriFileDecode($text));",
        "    if (name === \"c_escape\") return variantString(gdStringCEscape($text));",
        "    if (name === \"c_unescape\") return variantString(gdStringCUnescape($text));",
        "    if (name === \"json_escape\") return variantString(gdStringJsonEscape($text));",
        "    if (name === \"xml_escape\") return variantString(gdStringXmlEscape($text, Boolean($rawArgs[0] ?? false)));",
        "    if (name === \"xml_unescape\") return variantString(gdStringXmlUnescape($text));",
        "    if (name === \"strip_escapes\") return variantString(gdStringStripEscapes($text));",
        "    if (name === \"get_base_dir\") return variantString(gdStringGetBaseDir($text));",
        "    if (name === \"get_basename\") return variantString(gdStringGetBasename($text));",
        "    if (name === \"get_extension\") return variantString(gdStringGetExtension($text));",
        "    if (name === \"get_file\") return variantString(gdStringGetFile($text));",
        "    if (name === \"path_join\") return variantString(gdStringPathJoin($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"simplify_path\") return variantString(gdStringSimplifyPath($text));",
        "    if (name === \"is_absolute_path\") return variantBool(gdStringIsAbsolutePath($text));",
        "    if (name === \"is_relative_path\") return variantBool(gdStringIsRelativePath($text));",
        "    if (name === \"match\") return variantBool(gdStringMatch($text, String($rawArgs[0] ?? \"\"), true));",
        "    if (name === \"matchn\") return variantBool(gdStringMatch($text, String($rawArgs[0] ?? \"\"), false));",
        "    if (name === \"dedent\") return variantString(gdStringDedent($text));",
        "    if (name === \"indent\") return variantString(gdStringIndent($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"similarity\") return variantFloat(gdStringSimilarity($text, String($rawArgs[0] ?? \"\")));",
        "    if (name === \"is_subsequence_of\") return variantBool(gdStringIsSubsequenceOf($text, String($rawArgs[0] ?? \"\"), false));",
        "    if (name === \"is_subsequence_ofn\") return variantBool(gdStringIsSubsequenceOf($text, String($rawArgs[0] ?? \"\"), true));",
        "    if (name === \"casecmp_to\") return variantInt(gdStringCaseCompareTo($text, String($rawArgs[0] ?? \"\"), false));",
        "    if (name === \"nocasecmp_to\") return variantInt(gdStringCaseCompareTo($text, String($rawArgs[0] ?? \"\"), true));",
        "    if (name === \"naturalcasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), false, false));",
        "    if (name === \"naturalnocasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), true, false));",
        "    if (name === \"filecasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), false, true));",
        "    if (name === \"filenocasecmp_to\") return variantInt(gdStringNaturalCompare($text, String($rawArgs[0] ?? \"\"), true, true));",
        "    if (name === \"split_floats\") return ({ kind: \"packed\", packedKind: \"float64\", value: new GdPackedFloat64Array(gdStringSplitFloats($text, String($rawArgs[0] ?? \"\"), Boolean($rawArgs[1] ?? true))) } as never as Variant);",
        "    if (name === \"rsplit\") return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray(gdStringRsplit($text, String($rawArgs[0] ?? \"\"), Boolean($rawArgs[1] ?? true), Number($rawArgs[2] ?? 0))) } as never as Variant);",
        "    if (name === \"to_ascii_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToAsciiBuffer($text)) } as never as Variant);",
        "    if (name === \"to_utf8_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToUtf8Buffer($text)) } as never as Variant);",
        "    if (name === \"to_multibyte_char_buffer\") { const $encoding = String($rawArgs[0] ?? \"\").toLowerCase(); if ($encoding !== \"\" && $encoding !== \"utf-8\" && $encoding !== \"utf8\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray([]) } as never as Variant); return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray([...gdStringToUtf8Buffer($text), 0]) } as never as Variant); }",
        "    if (name === \"to_utf16_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToUtf16Buffer($text)) } as never as Variant);",
        "    if (name === \"to_utf32_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToUtf32Buffer($text)) } as never as Variant);",
        "    if (name === \"to_wchar_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringToWcharBuffer($text)) } as never as Variant);",
        "    if (name === \"hex_decode\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringHexDecode($text)) } as never as Variant);",
        "    if (name === \"md5_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringMd5Bytes($text)) } as never as Variant);",
        "    if (name === \"md5_text\") return variantString(gdStringMd5Text($text));",
        "    if (name === \"sha1_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringSha1Bytes($text)) } as never as Variant);",
        "    if (name === \"sha1_text\") return variantString(gdStringSha1Text($text));",
        "    if (name === \"sha256_buffer\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray(gdStringSha256Bytes($text)) } as never as Variant);",
        "    if (name === \"sha256_text\") return variantString(gdStringSha256Text($text));",
        "    if (name === \"pad_decimals\") return variantString($gdStringPadDecimals($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"pad_zeros\") return variantString(gdStringPadZeros($text, Number($rawArgs[0] ?? 0)));",
        "    if (name === \"format\") return variantString(gdStringFormat($text, ($rawArgs[0] as never as GdArray | GdDict), String($rawArgs[1] ?? \"{_}\")));",
        "    if (name === \"join\") return variantString(gdStringJoin($text, (($rawArgs[0] as never as { values(): readonly never[] }).values()).map((item) => String(item))));",
        "    if (name === \"bigrams\") return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray(gdStringBigrams($text)) } as never as Variant);",
        "  }",
        "  if (receiver.kind === \"packed\") {",
        "    if (name === \"get_string_from_multibyte_char\" && receiver.packedKind === \"byte\") { const $encoding = String($rawArgs[0] ?? \"\").toLowerCase(); if ($encoding !== \"\" && $encoding !== \"utf-8\" && $encoding !== \"utf8\") return variantString(\"\"); const $b = receiver.value as never as { size(): number; get(i: number): number; slice(a: number, b: number): { getStringFromUtf8(): string } }; let $end = $b.size(); for (let $i = 0; $i < $b.size(); $i += 1) { if (Number($b.get($i)) === 0) { $end = $i; break; } } return variantString($b.slice(0, $end).getStringFromUtf8()); }",
        "    return $callMath(receiver.value as never as object);",
        "  }",
        "  throw new Error(\"Invalid method '\" + name + \"' on Variant\");",
        "}",
        "",
      ]
    : [];
  const variantIndexReadHelper = sets.variantIndexReadHelper
    ? [
        "function $variantIndexGet(receiver: Variant, index: object | number | string | boolean | null | undefined): Variant {",
        "  const $rawIndex = $variantUnwrapRaw(index);",
        "  if (receiver.kind === \"array\") { const $array = receiver.value; const $i = Number($rawIndex); return $variantBoxRaw($array.get($i) as never); }",
        "  if (receiver.kind === \"dict\") { const $dict = receiver.value; return $variantBoxRaw($dict.get($rawIndex as never) as never); }",
        "  if (receiver.kind === \"string\") { const $text = receiver.value; return variantString($text.charAt(Number($rawIndex))); }",
        "  throw new Error(\"Invalid Variant index read\");",
        "}",
        "",
      ]
    : [];
  const variantIndexWriteHelper = sets.variantIndexWriteHelper
    ? [
        "function $variantIndexSet(receiver: Variant, index: object | number | string | boolean | null | undefined, value: Variant): void {",
        "  const $rawIndex = $variantUnwrapRaw(index);",
        "  const $rawValue = $variantUnwrapRaw(value);",
        "  if (receiver.kind === \"array\") { const $array = receiver.value; if ((($array) as never as { $readOnly?: boolean }).$readOnly === true) return; const $stored = $array.elementKind === undefined || $array.elementKind === \"Variant\" ? value : $rawValue; $array.set(Number($rawIndex), $stored as never); return; }",
        "  if (receiver.kind === \"dict\") { const $dict = receiver.value; if ((($dict) as never as { $readOnly?: boolean }).$readOnly === true) return; const $stored = $dict.valueKind === undefined || $dict.valueKind === \"Variant\" ? value : $rawValue; $dict.set($rawIndex as never, $stored as never); return; }",
        "  throw new Error(\"Invalid Variant index write\");",
        "}",
        "",
      ]
    : [];
  const dictGetVariantHelper = sets.dictGetVariantHelper
    ? [
        "function $dictGetVariant(dict: GdDict, key: number | string | boolean | object | null, fallback: Variant | undefined): Variant {",
        "  if (dict.has(key as never)) return dict.get(key as never) as Variant;",
        "  return fallback === undefined ? variantNull() : fallback;",
        "}",
        "",
      ]
    : [];
  const variantArrayKinds = sets.variantArrayHelperKinds;
  const variantArrayNeedHas = variantArrayKinds.has("has");
  const variantArrayNeedErase = variantArrayKinds.has("erase");
  const variantArrayNeedCount = variantArrayKinds.has("count");
  const variantArrayNeedRfind = variantArrayKinds.has("rfind");
  const variantArrayNeedFind = variantArrayKinds.has("find");
  const variantArrayNeedSort = variantArrayKinds.has("sort");
  const variantArrayNeedMin = variantArrayKinds.has("min") || variantArrayKinds.has("max");
  const variantArrayNeedBsearch = variantArrayKinds.has("bsearch");
  const variantArrayNeedCore =
    variantArrayNeedHas ||
    variantArrayNeedErase ||
    variantArrayNeedCount ||
    variantArrayNeedRfind ||
    variantArrayNeedFind ||
    variantArrayNeedSort ||
    variantArrayNeedMin ||
    variantArrayNeedBsearch;
  const variantArrayNeedCompare = variantArrayNeedSort || variantArrayNeedMin || variantArrayNeedBsearch;
  const variantArrayHelpers = [
    ...(variantArrayNeedCore
      ? [
        "function $isVariant(value: object | number | string | boolean | null | undefined): value is Variant {",
        "  return typeof value === \"object\" && value !== null && \"kind\" in value;",
        "}",
        "function $variantEquals(left: Variant, right: Variant): boolean {",
        "  const leftMeta = left as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  const rightMeta = right as never as { $variantType?: string; $transform2d?: { equals(other: never): boolean }; $mathValue?: { equals(other: never): boolean } };",
        "  if (leftMeta.$variantType === \"transform2d\" || rightMeta.$variantType === \"transform2d\") {",
        "    return leftMeta.$transform2d !== undefined && rightMeta.$transform2d !== undefined && leftMeta.$transform2d.equals(rightMeta.$transform2d as never);",
        "  }",
        "  if (",
        "    leftMeta.$variantType === \"transform3d\" || leftMeta.$variantType === \"basis\" || leftMeta.$variantType === \"aabb\" || leftMeta.$variantType === \"projection\" ||",
        "    rightMeta.$variantType === \"transform3d\" || rightMeta.$variantType === \"basis\" || rightMeta.$variantType === \"aabb\" || rightMeta.$variantType === \"projection\"",
        "  ) {",
        "    if (leftMeta.$variantType !== rightMeta.$variantType) return false;",
        "    return leftMeta.$mathValue !== undefined && rightMeta.$mathValue !== undefined && leftMeta.$mathValue.equals(rightMeta.$mathValue as never);",
        "  }",
        "  const kind = left.kind;",
        "  if (kind !== right.kind) return false;",
        "  if (kind === \"int\" || kind === \"float\") {",
        "    return (left as { kind: \"int\" | \"float\"; value: number }).value === (right as { kind: \"int\" | \"float\"; value: number }).value;",
        "  }",
        "  if (kind === \"string\") {",
        "    return (left as { kind: \"string\"; value: string }).value === (right as { kind: \"string\"; value: string }).value;",
        "  }",
        "  if (kind === \"bool\") {",
        "    return (left as { kind: \"bool\"; value: boolean }).value === (right as { kind: \"bool\"; value: boolean }).value;",
        "  }",
        "  if (kind === \"null\") return true;",
        "  if (kind === \"vector2\" || kind === \"vector2i\" || kind === \"vector3\" || kind === \"vector3i\" || kind === \"vector4\" || kind === \"vector4i\" || kind === \"rect2\" || kind === \"rect2i\" || kind === \"color\" || kind === \"plane\" || kind === \"quaternion\") {",
        "    return (left as never as { readonly value: { equals(other: never): boolean } }).value.equals((right as never as { readonly value: never }).value);",
        "  }",
        "  if (kind === \"packed\") {",
        "    const leftPacked = left as never as { packedKind: string; value: { equals(other: never): boolean } };",
        "    const rightPacked = right as never as { packedKind: string; value: never };",
        "    return leftPacked.packedKind === rightPacked.packedKind && leftPacked.value.equals(rightPacked.value);",
        "  }",
        "  return left === right;",
        "}",
      ]
      : []),
    ...(variantArrayNeedHas
      ? [
        "function $variantArrayHas(array: GdArray, value: Variant): boolean {",
        "  for (const item of array.values()) {",
        "    if ($isVariant(item) && $variantEquals(item, value)) return true;",
        "  }",
        "  return false;",
        "}",
      ]
      : []),
    ...(variantArrayNeedErase
      ? [
        "function $variantArrayErase(array: GdArray, value: Variant): void {",
        "  const values = array.values();",
        "  for (let index = 0; index < values.length; index += 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) {",
        "      array.removeAt(index);",
        "      return;",
        "    }",
        "  }",
        "}",
      ]
      : []),
    ...(variantArrayNeedCount
      ? [
        "function $variantArrayCount(array: GdArray, value: Variant): number {",
        "  let count = 0;",
        "  for (const item of array.values()) {",
        "    if ($isVariant(item) && $variantEquals(item, value)) count += 1;",
        "  }",
        "  return count;",
        "}",
      ]
      : []),
    ...(variantArrayNeedRfind
      ? [
        "function $variantArrayRfind(array: GdArray, value: Variant, from: number | undefined): number {",
        "  const values = array.values();",
        "  let start = from === undefined ? values.length - 1 : from < 0 ? values.length + from : from;",
        "  if (start >= values.length) start = values.length - 1;",
        "  for (let index = start; index >= 0; index -= 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) return index;",
        "  }",
        "  return -1;",
        "}",
      ]
      : []),
    ...(variantArrayNeedFind
      ? [
        "function $variantArrayFind(array: GdArray, value: Variant, from: number | undefined): number {",
        "  const values = array.values();",
        "  const start = from === undefined ? 0 : from;",
        "  if (start < 0) return -1;",
        "  for (let index = start; index < values.length; index += 1) {",
        "    const item = values[index];",
        "    if ($isVariant(item) && $variantEquals(item, value)) return index;",
        "  }",
        "  return -1;",
        "}",
      ]
      : []),
    ...(variantArrayNeedCompare
      ? [
        "function $variantCompare(left: Variant, right: Variant): number | undefined {",
        "  if ((left.kind === \"int\" || left.kind === \"float\") && (right.kind === \"int\" || right.kind === \"float\")) {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"string\" && right.kind === \"string\") {",
        "    return left.value < right.value ? -1 : left.value > right.value ? 1 : 0;",
        "  }",
        "  if (left.kind === \"bool\" && right.kind === \"bool\") {",
        "    return left.value === right.value ? 0 : left.value ? 1 : -1;",
        "  }",
        "  if (left.kind === \"null\" && right.kind === \"null\") return 0;",
        "  return undefined;",
        "}",
      ]
      : []),
    ...(variantArrayNeedSort
      ? [
        "function $variantArraySort(array: GdArray): void {",
        "  const values = array.values().slice();",
        "  for (let i = 0; i < values.length; i += 1) {",
        "    for (let j = i + 1; j < values.length; j += 1) {",
        "      const left = values[i];",
        "      const right = values[j];",
        "      if (!$isVariant(left) || !$isVariant(right) || $variantCompare(left, right) === undefined) return;",
        "    }",
        "  }",
        "  values.sort((left, right) => (($isVariant(left) && $isVariant(right) ? $variantCompare(left, right) : undefined) ?? 0));",
        "  for (let i = 0; i < values.length; i += 1) {",
        "    const value = values[i];",
        "    if (value !== undefined) array.set(i, value);",
        "  }",
        "}",
      ]
      : []),
    ...(variantArrayNeedMin
      ? [
        "function $variantArrayMin(array: GdArray, maximum: boolean): Variant {",
        "  const values = array.values();",
        "  if (values.length === 0) throw new RangeError(\"array is empty\");",
        "  let best: Variant | undefined;",
        "  for (const item of values) {",
        "    if (!$isVariant(item)) return variantNull();",
        "    if (best === undefined) {",
        "      best = item;",
        "      continue;",
        "    }",
        "    const cmp = $variantCompare(item, best);",
        "    if (cmp === undefined) return variantNull();",
        "    if (maximum ? cmp > 0 : cmp < 0) best = item;",
        "  }",
        "  return best ?? variantNull();",
        "}",
      ]
      : []),
    ...(variantArrayNeedBsearch
      ? [
        "function $variantArrayBsearch(array: GdArray, value: Variant, before: boolean): number {",
        "  const values = array.values();",
        "  let lo = 0;",
        "  let hi = values.length;",
        "  while (lo < hi) {",
        "    const mid = Math.floor((lo + hi) / 2);",
        "    const item = values[mid];",
        "    if (item === undefined) break;",
        "    const cmp = $isVariant(item) ? $variantCompare(item, value) : undefined;",
        "    if (cmp === undefined) throw new Error(\"Cannot compare values in bsearch\");",
        "    if (before ? cmp < 0 : cmp <= 0) lo = mid + 1;",
        "    else hi = mid;",
        "  }",
        "  return lo;",
        "}",
      ]
      : []),
    ...(variantArrayNeedCore ? [""] : []),
  ];
  const callableResultHelper = sets.callableResultHelper
    ? [
        "function $boxCallableResult(value: object | number | string | boolean | null | undefined): Variant {",
        "  if (value === null || value === undefined) return variantNull();",
        "  if (typeof value === \"number\") return Number.isInteger(value) ? variantInt(value) : variantFloat(value);",
        "  if (typeof value === \"string\") return variantString(value);",
        "  if (typeof value === \"boolean\") return variantBool(value);",
        "  if (\"kind\" in value) return value as never as Variant;",
        "  throw new Error(\"Callable returned an unsupported value type\");",
        "}",
        "",
      ]
    : [];
  const variantAsIntHelper = sets.variantAsIntHelper
    ? [
        "function $variantAsInt(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return Math.trunc(value.value);",
        "  if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "  if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    return Number.isNaN(parsed) ? 0 : Math.trunc(parsed);",
        "  }",
        "  throw $gdInvalidCast(\"int\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const variantAsFloatHelper = sets.variantAsFloatHelper
    ? [
        "function $variantAsFloat(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): number {",
        "  if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "  if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "  if (value.kind === \"string\") {",
        "    const parsed = Number(value.value.trim());",
        "    return Number.isNaN(parsed) ? 0 : parsed;",
        "  }",
        "  throw $gdInvalidCast(\"float\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const variantAsStringHelper = sets.variantAsStringHelper
    ? [
        "function $variantAsString(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): string {",
        "  if (value.kind === \"string\") return value.value;",
        "  throw $gdInvalidCast(\"String\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const variantAsBoolHelper = sets.variantAsBoolHelper
    ? [
        "function $variantAsBool(value: Variant, line: number = 0, fn: string = \"_initialize\", owner: string = \"\"): boolean {",
        "  if (value.kind === \"bool\") return value.value;",
        "  throw $gdInvalidCast(\"bool\", line, fn, owner);",
        "}",
        "",
      ]
    : [];
  const variantAsMathHelpers = [...sets.variantAsMathKinds].flatMap((kind) => {
    const custom = customMathVariantInfo(kind);
    if (custom !== undefined) {
      return [
        `function $variantAsMath_${kind}(value: Variant, line: number = 0, fn: string = "_initialize", owner: string = ""): ${mathClass(kind)} {`,
        `  const $v = value as never as { $variantType?: string; ${custom.field}?: ${mathClass(kind)} };`,
        `  if ($v.$variantType === ${JSON.stringify(custom.variantType)} && $v.${custom.field} !== undefined) return $v.${custom.field};`,
        `  throw $gdInvalidCast("${mathClass(kind)}", line, fn, owner);`,
        "}",
        "",
      ];
    }
    return [
      `function $variantAsMath_${kind}(value: Variant, line: number = 0, fn: string = "_initialize", owner: string = ""): ${mathClass(kind)} {`,
      `  if (value.kind === \"${kind}\") return value.value;`,
      `  throw $gdInvalidCast("${mathClass(kind)}", line, fn, owner);`,
      "}",
      "",
    ];
  });
  const variantAsPackedHelpers = [...sets.variantAsPackedKinds].flatMap((kind) => [
    `function $variantAsPacked_${kind}(value: Variant, line: number = 0, fn: string = "_initialize", owner: string = ""): ${packedClass(kind)} {`,
    `  if (value.kind === \"packed\" && value.packedKind === \"${kind}\") return value.value as ${packedClass(kind)};`,
    `  throw $gdInvalidCast("${packedClass(kind)}", line, fn, owner);`,
    "}",
    "",
  ]);
  const mathKeyParts = (kind: string, value: string): string[] => {
    switch (kind) {
      case "vector2":
        return [`${value}.x`, `${value}.y`];
      case "vector2i":
        return [`${value}.x`, `${value}.y`];
      case "vector3":
        return [`${value}.x`, `${value}.y`, `${value}.z`];
      case "vector3i":
        return [`${value}.x`, `${value}.y`, `${value}.z`];
      case "vector4":
        return [`${value}.x`, `${value}.y`, `${value}.z`, `${value}.w`];
      case "vector4i":
        return [`${value}.x`, `${value}.y`, `${value}.z`, `${value}.w`];
      case "color":
        return [`${value}.r`, `${value}.g`, `${value}.b`, `${value}.a`];
      case "quaternion":
        return [`${value}.x`, `${value}.y`, `${value}.z`, `${value}.w`];
      case "plane":
        return [`${value}.normal.x`, `${value}.normal.y`, `${value}.normal.z`, `${value}.d`];
      case "rect2":
      case "rect2i":
        return [
          `${value}.getPosition().x`,
          `${value}.getPosition().y`,
          `${value}.getSize().x`,
          `${value}.getSize().y`,
        ];
      default:
        return [];
    }
  };
  const dictMathKeyEncodeHelpers = [...sets.dictMathKeyEncodeKinds].flatMap((kind) => {
    if (customMathVariantInfo(kind) !== undefined) {
      return [
        `function $encodeDictKey_${kind}(value: ${mathClass(kind)}): string {`,
        "  return value.toKeyString();",
        "}",
        "",
      ];
    }
    const parts = mathKeyParts(kind, "value");
    if (parts.length === 0) return [];
    const encoded = parts.map((part) => `String(${part})`).join(", ");
    return [
      `function $encodeDictKey_${kind}(value: ${mathClass(kind)}): string {`,
      `  return [${encoded}].join(\",\");`,
      "}",
      "",
    ];
  });
  const dictMathKeyDecodeHelpers = [...sets.dictMathKeyDecodeKinds].flatMap((kind) => {
    if (customMathVariantInfo(kind) !== undefined) {
      return [
        `function $decodeDictKey_${kind}(key: string): ${mathClass(kind)} {`,
        `  return ${mathClass(kind)}.fromKeyString(key);`,
        "}",
        "",
      ];
    }
    const parts = mathKeyParts(kind, "value");
    if (parts.length === 0) return [];
    const ctorArgs = parts.map((_, index) => `Number(parts[${String(index)}] ?? 0)`).join(", ");
    return [
      `function $decodeDictKey_${kind}(key: string): ${mathClass(kind)} {`,
      "  const parts = key.split(\",\");",
      `  return new ${mathClass(kind)}(${ctorArgs});`,
      "}",
      "",
    ];
  });
  const mathKeyDictPrintSpecs = [...sets.mathKeyDictPrintSpecs].map((spec) => {
    const [keyKind = "", formatKind = "boxed"] = spec.split("|");
    return { keyKind, formatKind };
  });
  const objectKeyDictPrintSpecs = [...sets.objectKeyDictPrintSpecs].map((spec) => {
    const [keyKind = "", className = "", formatKind = "boxed"] = spec.split("|");
    return { keyKind, className, formatKind };
  });
  const typedValueDictPrintSpecs = [...sets.typedValueDictPrintSpecs];
  const typedArrayPrintSpecs = [...sets.typedArrayPrintSpecs].map((spec) => {
    const [kind = "", className = ""] = spec.split("|");
    return { kind, className };
  });
  const needsQuotedVariantPrint = [...mathKeyDictPrintSpecs, ...objectKeyDictPrintSpecs].some(
    (spec) => spec.formatKind === "boxed",
  );
  const quotedVariantPrintHelper = needsQuotedVariantPrint
    ? [
        "function $formatQuotedDictVariant(value: Variant): string {",
        "  if (value.kind === \"string\") return JSON.stringify(value.value);",
        "  if (value.kind === \"array\" || value.kind === \"dict\") return value.value.toPrintString();",
        "  return variantToPrint(value);",
        "}",
        "",
      ]
    : [];
  const dictPrintValueExpr = (formatKind: string): string => {
    switch (formatKind) {
      case "int":
        return "gdFormatInt(dict.get(key) as number)";
      case "float":
        return "gdFormatFloat(dict.get(key) as number)";
      case "bool":
        return "gdFormatBool(dict.get(key) as boolean)";
      case "null":
        return "\"null\"";
      case "string":
        return "JSON.stringify(dict.get(key))";
      case "class":
        return "$formatGodotObject(dict.get(key) as never as object)";
      case "callable":
        return "$formatDictKey_callable(dict.get(key) as never as object)";
      case "signal":
        return "$formatDictKey_signal(dict.get(key) as never as $GdSignal)";
      default:
        return "$formatQuotedDictVariant(dict.get(key) as Variant)";
    }
  };
  const typedValueDictPrintHelpers = typedValueDictPrintSpecs.flatMap((formatKind) => [
    `function $printTypedValueDict_${formatKind}(dict: GdDict): string {`,
    "  const keys = dict.keys();",
    "  if (keys.length === 0) return \"{  }\";",
    `  return \"{ \" + keys.map((key) => (typeof key === \"string\" ? JSON.stringify(key) : String(key)) + \": \" + ${dictPrintValueExpr(formatKind)}).join(\", \") + \" }\";`,
    "}",
    "",
  ]);
  const mathKeyDictPrintHelpers = mathKeyDictPrintSpecs.flatMap(({ keyKind, formatKind }) => {
    const valueExpr = dictPrintValueExpr(formatKind);
    return [
      `function $printMathKeyDict_${keyKind}_${formatKind}(dict: GdDict): string {`,
      "  const keys = dict.keys();",
      "  if (keys.length === 0) return \"{  }\";",
      `  return \"{ \" + keys.map((key) => $decodeDictKey_${keyKind}(String(key)).toPrintString() + \": \" + ${valueExpr}).join(\", \") + \" }\";`,
      "}",
      "",
    ];
  });
  const floatKeyDictPrintHelpers = [...sets.floatKeyDictPrintSpecs].flatMap((formatKind) => [
    `function $printFloatKeyDict_${formatKind}(dict: GdDict): string {`,
    "  const keys = dict.keys();",
    "  if (keys.length === 0) return \"{  }\";",
    `  return \"{ \" + keys.map((key) => gdFormatFloat(Number(key)) + \": \" + ${dictPrintValueExpr(formatKind)}).join(\", \") + \" }\";`,
    "}",
    "",
  ]);
  const classKeyNames = [
    ...new Set(
      objectKeyDictPrintSpecs
        .filter((spec) => spec.keyKind === "class")
        .map((spec) => (spec.className === "" ? "Object" : spec.className)),
    ),
  ];
  const needsCallableKeyFormatter =
    sets.callableFormatHelper ||
    objectKeyDictPrintSpecs.some((spec) => spec.keyKind === "callable" || spec.formatKind === "callable") ||
    typedValueDictPrintSpecs.includes("callable") ||
    typedArrayPrintSpecs.some((spec) => spec.kind === "callable");
  const needsSignalKeyFormatter =
    sets.signalFormatHelper ||
    objectKeyDictPrintSpecs.some((spec) => spec.keyKind === "signal" || spec.formatKind === "signal") ||
    typedValueDictPrintSpecs.includes("signal") ||
    typedArrayPrintSpecs.some((spec) => spec.kind === "signal");
  const needsObjectIdReverse = sets.instanceFromIdHelper || sets.isInstanceIdValidHelper;
  const godotObjectIdHelpers = sets.godotObjectIdHelper
    ? [
        "const $godotObjectIdMap = new Map<object, number>();",
        ...(needsObjectIdReverse ? ["const $godotObjectById = new Map<number, object>();"] : []),
        "let $godotObjectIdNext = 1;",
        "function $godotObjectId(value: object | null | undefined): number {",
        "  if (value === null || value === undefined) return 0;",
        "  let $id = $godotObjectIdMap.get(value);",
        "  if ($id === undefined) {",
        "    $id = $godotObjectIdNext;",
        "    $godotObjectIdNext += 1;",
        "    $godotObjectIdMap.set(value, $id);",
        ...(needsObjectIdReverse ? ["    $godotObjectById.set($id, value);"] : []),
        "  }",
        "  return $id;",
        "}",
        "",
        ...(sets.instanceFromIdHelper
          ? [
              "function $gdInstanceFromId(id: number): Variant {",
              "  const $object = $godotObjectById.get(Math.trunc(id));",
              "  if ($object === undefined) return ({ kind: \"json\", printValue: \"<Object#null>\", jsonValue: \"null\", rawValue: null, $typeCode: 24, $scriptNull: true } as never as Variant);",
              "  return ({ kind: \"json\", printValue: $formatGodotObject($object), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object } as never as Variant);",
              "}",
              "",
            ]
          : []),
        ...(sets.isInstanceIdValidHelper
          ? [
              "function $gdIsInstanceIdValid(id: number): boolean {",
              "  return $godotObjectById.has(Math.trunc(id));",
              "}",
              "",
            ]
          : []),
      ]
    : [];
  const godotObjectFormatHelpers =
    sets.godotObjectFormatHelper ||
    classKeyNames.length > 0 ||
    objectKeyDictPrintSpecs.some((spec) => spec.formatKind === "class") ||
    typedValueDictPrintSpecs.includes("class") ||
    typedArrayPrintSpecs.some((spec) => spec.kind === "class")
      ? [
          "const $godotObjectIds = new Map<object, number>();",
          "let $godotObjectNext = 1;",
          "function $formatGodotObject(value: object): string {",
          "  let id = $godotObjectIds.get(value);",
          "  if (id === undefined) {",
          "    id = $godotObjectNext;",
          "    $godotObjectNext += 1;",
          "    $godotObjectIds.set(value, id);",
          "  }",
          "  return \"<RefCounted#-\" + String(id) + \">\";",
          "}",
          "",
        ]
      : [];
  const objectKeyFormatHelpers = [
    ...classKeyNames.flatMap((className) => [
      `function $formatDictKey_class_${className}(key: ${className}): string {`,
      "  return $formatGodotObject(key);",
      "}",
      "",
    ]),
    ...(needsCallableKeyFormatter
      ? [
          "function $formatDictKey_callable(key: object): string {",
          "  const $name = (key as never as { $gdName?: string }).$gdName;",
          "  return ($name === undefined ? \"<anonymous lambda>\" : $name) + \"(lambda)\";",
          "}",
          "",
        ]
      : []),
    ...(needsSignalKeyFormatter
      ? [
          "function $formatDictKey_signal(key: $GdSignal): string {",
          "  return \"[signal]\" + key.$name;",
          "}",
          "",
        ]
      : []),
  ];
  const objectKeyDictPrintHelpers = objectKeyDictPrintSpecs.flatMap(({ keyKind, className, formatKind }) => {
    const keyExpr =
      keyKind === "class"
        ? `$formatDictKey_class_${className}(key as never as ${className})`
        : keyKind === "callable"
          ? "$formatDictKey_callable(key as never as object)"
          : "$formatDictKey_signal(key as never as $GdSignal)";
    return [
      `function ${dictObjectPrintHelperName(keyKind, className, formatKind)}(dict: GdDict): string {`,
      "  const keys = dict.keys();",
      "  if (keys.length === 0) return \"{  }\";",
      `  return \"{ \" + keys.map((key) => ${keyExpr} + \": \" + ${dictPrintValueExpr(formatKind)}).join(\", \") + \" }\";`,
      "}",
      "",
    ];
  });
  const typedArrayPrintHelpers = typedArrayPrintSpecs.flatMap(({ kind, className }) => {
    const elementExpr =
      kind === "class"
        ? "$formatGodotObject(item as never as object)"
        : kind === "callable"
          ? "$formatDictKey_callable(item as never as object)"
          : kind === "stringName"
            ? "(\"&\" + JSON.stringify(String(item)))"
            : "$formatDictKey_signal(item as never as $GdSignal)";
    return [
      `function $printTypedArray_${kind}_${className}(array: GdArray): string {`,
      `  return \"[\" + array.values().map((item) => ${elementExpr}).join(\", \") + \"]\";`,
      "}",
      "",
    ];
  });
  const stringFormatHelpers = sets.stringFormatHelpers
    ? [
        "function $fmtInt(value: number, sign: string): string {",
        "  const text = String(Math.trunc(value));",
        "  return value >= 0 && sign !== \"\" ? sign + text : text;",
        "}",
        "function $fmtFloat(value: number, precision: number, sign: string): string {",
        "  const text = value.toFixed(precision);",
        "  return value >= 0 && sign !== \"\" ? sign + text : text;",
        "}",
        "function $fmtRadix(value: number, radix: number, upper: boolean, sign: string): string {",
        "  const n = Math.trunc(value);",
        "  let text = Math.abs(n).toString(radix);",
        "  if (upper) text = text.toUpperCase();",
        "  if (n < 0) return \"-\" + text;",
        "  return sign === \"\" ? text : sign + text;",
        "}",
        "function $fmtChar(value: number): string { return String.fromCodePoint(Math.trunc(value)); }",
        "function $fmtPad(text: string, width: number, zero: boolean, left: boolean): string {",
        "  if (text.length >= width) return text;",
        "  if (left) return text.padEnd(width, \" \");",
        "  if (zero) {",
        "    const sign = text.startsWith(\"-\") || text.startsWith(\"+\") || text.startsWith(\" \") ? text.slice(0, 1) : \"\";",
        "    const body = sign === \"\" ? text : text.slice(1);",
        "    return sign + body.padStart(width - sign.length, \"0\");",
        "  }",
        "  return text.padStart(width, \" \");",
        "}",
        "",
      ]
    : [];
  const padDecimalsHelper = sets.padDecimalsHelper
    ? [
        "function $gdStringPadDecimals(value: string, digits: number): string {",
        "  const $dot = value.indexOf(\".\");",
        "  if (digits <= 0) return $dot < 0 ? value : value.slice(0, $dot);",
        "  if ($dot < 0) {",
        "    let $result = value + \".\";",
        "    for (let $i = 0; $i < digits; $i += 1) $result += \"0\";",
        "    return $result;",
        "  }",
        "  const $decimals = value.length - $dot - 1;",
        "  if ($decimals >= digits) return value.slice(0, $dot + 1 + digits);",
        "  let $result = value;",
        "  for (let $i = $decimals; $i < digits; $i += 1) $result += \"0\";",
        "  return $result;",
        "}",
        "",
      ]
    : [];
  const printRichHelper = sets.printRichHelper
    ? [
        "function $gdPrintRichColor(name: string, mode: number): string {",
        "  if (mode === 0) {",
        "    if (name === \"black\") return \"30\";",
        "    if (name === \"red\") return \"91\";",
        "    if (name === \"green\" || name === \"lime\") return \"92\";",
        "    if (name === \"yellow\") return \"93\";",
        "    if (name === \"blue\") return \"94\";",
        "    if (name === \"magenta\") return \"95\";",
        "    if (name === \"pink\") return \"38;5;218\";",
        "    if (name === \"purple\") return \"38;5;98\";",
        "    if (name === \"cyan\") return \"96\";",
        "    if (name === \"white\") return \"97\";",
        "    if (name === \"orange\") return \"38;5;208\";",
        "    if (name === \"gray\") return \"90\";",
        "  } else if (mode === 1) {",
        "    if (name === \"black\") return \"40\";",
        "    if (name === \"red\") return \"101\";",
        "    if (name === \"green\" || name === \"lime\") return \"102\";",
        "    if (name === \"yellow\") return \"103\";",
        "    if (name === \"blue\") return \"104\";",
        "    if (name === \"magenta\") return \"105\";",
        "    if (name === \"pink\") return \"48;5;218\";",
        "    if (name === \"purple\") return \"48;5;98\";",
        "    if (name === \"cyan\") return \"106\";",
        "    if (name === \"white\") return \"107\";",
        "    if (name === \"orange\") return \"48;5;208\";",
        "    if (name === \"gray\") return \"100\";",
        "  } else {",
        "    if (name === \"black\") return \"30;40\";",
        "    if (name === \"red\") return \"91;101\";",
        "    if (name === \"green\" || name === \"lime\") return \"92;102\";",
        "    if (name === \"yellow\") return \"93;103\";",
        "    if (name === \"blue\") return \"94;104\";",
        "    if (name === \"magenta\") return \"95;105\";",
        "    if (name === \"pink\") return \"38;5;218;48;5;218\";",
        "    if (name === \"purple\") return \"38;5;98;48;5;98\";",
        "    if (name === \"cyan\") return \"96;106\";",
        "    if (name === \"white\") return \"97;107\";",
        "    if (name === \"orange\") return \"38;5;208;48;5;208\";",
        "    if (name === \"gray\") return \"90;100\";",
        "  }",
        "  const $c = GdColor.fromString(name, new GdColor());",
        "  const $r = Math.trunc(Math.fround($c.r * 255));",
        "  const $g = Math.trunc(Math.fround($c.g * 255));",
        "  const $b = Math.trunc(Math.fround($c.b * 255));",
        "  if (mode === 0) return \"38;2;\" + $r + \";\" + $g + \";\" + $b;",
        "  if (mode === 1) return \"48;2;\" + $r + \";\" + $g + \";\" + $b;",
        "  return \"38;2;\" + $r + \";\" + $g + \";\" + $b + \";48;2;\" + $r + \";\" + $g + \";\" + $b;",
        "}",
        "function $gdPrintRich(text: string): string {",
        "  let output = \"\";",
        "  let pos = 0;",
        "  while (pos <= text.length) {",
        "    let brkPos = text.indexOf(\"[\", pos);",
        "    if (brkPos < 0) brkPos = text.length;",
        "    let txt = brkPos > pos ? text.slice(pos, brkPos) : \"\";",
        "    if (brkPos === text.length) {",
        "      output += txt;",
        "      break;",
        "    }",
        "    const brkEnd = text.indexOf(\"]\", brkPos + 1);",
        "    if (brkEnd === -1) {",
        "      txt += text.slice(brkPos);",
        "      output += txt;",
        "      break;",
        "    }",
        "    pos = brkEnd + 1;",
        "    output += txt;",
        "    const tag = text.slice(brkPos + 1, brkEnd);",
        "    if (tag === \"b\") output += \"\\u001b[1m\";",
        "    else if (tag === \"/b\") output += \"\\u001b[22m\";",
        "    else if (tag === \"i\") output += \"\\u001b[3m\";",
        "    else if (tag === \"/i\") output += \"\\u001b[23m\";",
        "    else if (tag === \"u\") output += \"\\u001b[4m\";",
        "    else if (tag === \"/u\") output += \"\\u001b[24m\";",
        "    else if (tag === \"s\") output += \"\\u001b[9m\";",
        "    else if (tag === \"/s\") output += \"\\u001b[29m\";",
        "    else if (tag === \"indent\") output += \"    \";",
        "    else if (tag === \"/indent\" || tag === \"url\" || tag === \"/url\" || tag === \"/center\" || tag === \"/right\") output += \"\";",
        "    else if (tag === \"code\") output += \"\\u001b[2m\";",
        "    else if (tag === \"/code\") output += \"\\u001b[22m\";",
        "    else if (tag === \"center\") output += \"\\n\\t\\t\\t\";",
        "    else if (tag === \"right\") output += \"\\n\\t\\t\\t\\t\\t\\t\";",
        "    else if (tag.startsWith(\"color=\")) output += \"\\u001b[\" + $gdPrintRichColor(tag.slice(6), 0) + \"m\";",
        "    else if (tag === \"/color\") output += \"\\u001b[39m\";",
        "    else if (tag.startsWith(\"bgcolor=\")) output += \"\\u001b[\" + $gdPrintRichColor(tag.slice(8), 1) + \"m\";",
        "    else if (tag === \"/bgcolor\") output += \"\\u001b[49m\";",
        "    else if (tag.startsWith(\"fgcolor=\")) output += \"\\u001b[\" + $gdPrintRichColor(tag.slice(8), 2) + \"m\";",
        "    else if (tag === \"/fgcolor\") output += \"\\u001b[39;49m\";",
        "    else {",
        "      output += \"[\";",
        "      pos = brkPos + 1;",
        "    }",
        "  }",
        "  output += \"\\u001b[0m\";",
        "  return output;",
        "}",
        "",
      ]
    : [];
  const typeConvertHelper = sets.typeConvertHelper
    ? [
        "function $gdTypeConvertTransform2D(value: $GdTransform2D): Variant {",
        "  return ({ kind: \"json\", printValue: value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"transform2d\", $typeCode: 11, $transform2d: value } as never as Variant);",
        "}",
        "function $gdTypeConvertBasis(value: $GdBasis): Variant {",
        "  return ({ kind: \"json\", printValue: value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"basis\", $typeCode: 17, $mathValue: value } as never as Variant);",
        "}",
        "function $gdTypeConvertAABB(value: $GdAABB): Variant {",
        "  return ({ kind: \"json\", printValue: value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"aabb\", $typeCode: 16, $mathValue: value } as never as Variant);",
        "}",
        "function $gdTypeConvertTransform3D(value: $GdTransform3D): Variant {",
        "  return ({ kind: \"json\", printValue: value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"transform3d\", $typeCode: 18, $mathValue: value } as never as Variant);",
        "}",
        "function $gdTypeConvertProjection(value: $GdProjection): Variant {",
        "  return ({ kind: \"json\", printValue: value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"projection\", $typeCode: 19, $mathValue: value } as never as Variant);",
        "}",
        "function $gdTypeConvertBoxItem(item: number | string | boolean | null | Variant | object): Variant {",
        "  if (item === null) return variantNull();",
        "  if (typeof item === \"number\") return Number.isInteger(item) ? variantInt(item) : variantFloat(item);",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (typeof item === \"boolean\") return variantBool(item);",
        "  if (typeof item === \"function\") {",
        "    const $fnName = (item as never as { $gdName?: string }).$gdName;",
        "    return ({ kind: \"json\", printValue: ($fnName === undefined ? \"<anonymous lambda>\" : $fnName) + \"(lambda)\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25, $callable: item } as never as Variant);",
        "  }",
        "  const $kind = (item as never as { kind?: string }).kind;",
        "  if ($kind !== undefined) return item as never as Variant;",
        "  if (item instanceof GdArray) return ({ kind: \"array\", value: item } as never as Variant);",
        "  if (item instanceof GdDict) return ({ kind: \"dict\", value: item } as never as Variant);",
        "  if (item instanceof GdVector2) return ({ kind: \"vector2\", value: item } as never as Variant);",
        "  if (item instanceof GdVector2i) return ({ kind: \"vector2i\", value: item } as never as Variant);",
        "  if (item instanceof GdVector3) return ({ kind: \"vector3\", value: item } as never as Variant);",
        "  if (item instanceof GdVector3i) return ({ kind: \"vector3i\", value: item } as never as Variant);",
        "  if (item instanceof GdVector4) return ({ kind: \"vector4\", value: item } as never as Variant);",
        "  if (item instanceof GdVector4i) return ({ kind: \"vector4i\", value: item } as never as Variant);",
        "  if (item instanceof GdRect2) return ({ kind: \"rect2\", value: item } as never as Variant);",
        "  if (item instanceof GdRect2i) return ({ kind: \"rect2i\", value: item } as never as Variant);",
        "  if (item instanceof GdColor) return ({ kind: \"color\", value: item } as never as Variant);",
        "  if (item instanceof GdPlane) return ({ kind: \"plane\", value: item } as never as Variant);",
        "  if (item instanceof GdQuaternion) return ({ kind: \"quaternion\", value: item } as never as Variant);",
        "  if (item instanceof $GdTransform2D) return $gdTypeConvertTransform2D(item);",
        "  if (item instanceof $GdBasis) return $gdTypeConvertBasis(item);",
        "  if (item instanceof $GdAABB) return $gdTypeConvertAABB(item);",
        "  if (item instanceof $GdTransform3D) return $gdTypeConvertTransform3D(item);",
        "  if (item instanceof $GdProjection) return $gdTypeConvertProjection(item);",
        "  return ({ kind: \"json\", printValue: $formatGodotObject(item), jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: item } as never as Variant);",
        "}",
        "function $gdTypeConvertPackedBox(item: number | string | boolean | null | Variant | object, packedKind: string): Variant {",
        "  if (typeof item === \"number\") {",
        "    if (packedKind === \"float32\" || packedKind === \"float64\") return variantFloat(item);",
        "    return variantInt(Math.trunc(item));",
        "  }",
        "  if (typeof item === \"string\") return variantString(item);",
        "  if (packedKind === \"vector2\") return ({ kind: \"vector2\", value: item as never as GdVector2 } as never as Variant);",
        "  if (packedKind === \"vector3\") return ({ kind: \"vector3\", value: item as never as GdVector3 } as never as Variant);",
        "  if (packedKind === \"vector4\") return ({ kind: \"vector4\", value: item as never as GdVector4 } as never as Variant);",
        "  if (packedKind === \"color\") return ({ kind: \"color\", value: item as never as GdColor } as never as Variant);",
        "  return variantNull();",
        "}",
        "function $gdTypeConvertArrayItems(value: Variant): readonly Variant[] {",
        "  const $raw = value as never as { kind?: string; packedKind?: string; value?: { values(): readonly (number | string | boolean | null | Variant | object)[] } };",
        "  if ($raw.kind === \"array\" && $raw.value !== undefined) return $raw.value.values().map((item) => $gdTypeConvertBoxItem(item));",
        "  if ($raw.kind === \"packed\" && $raw.packedKind !== undefined && $raw.value !== undefined) {",
        "    const $packedKind = $raw.packedKind;",
        "    return $raw.value.values().map((item) => $gdTypeConvertPackedBox(item, $packedKind));",
        "  }",
        "  return [];",
        "}",
        "function $gdTypeConvert(value: Variant, target: number): Variant {",
        "  const $type = $variantTypeCode(value);",
        "  if (target === 0) return variantNull();",
        "  if (target === 1) {",
        "    if ($type === 0) return variantBool(false);",
        "    if ($type === 1) return variantBool((value as never as { value: boolean }).value);",
        "    if ($type === 2 || $type === 3) return variantBool((value as never as { value: number }).value !== 0);",
        "    if ($type === 4 || $type === 21 || $type === 22) return variantBool((value as never as { value: string }).value !== \"\");",
        "    if ($type === 5 || $type === 6) { const $v = (value as never as { value: { x: number; y: number } }).value; return variantBool($v.x !== 0 || $v.y !== 0); }",
        "    if ($type === 9 || $type === 10) { const $v = (value as never as { value: { x: number; y: number; z: number } }).value; return variantBool($v.x !== 0 || $v.y !== 0 || $v.z !== 0); }",
        "    if ($type === 12 || $type === 13) { const $v = (value as never as { value: { x: number; y: number; z: number; w: number } }).value; return variantBool($v.x !== 0 || $v.y !== 0 || $v.z !== 0 || $v.w !== 0); }",
        "    if ($type === 28) return variantBool(!(value as never as { value: GdArray }).value.isEmpty());",
        "    if ($type === 27) return variantBool((value as never as { value: GdDict }).value.size() > 0);",
        "    if ($type >= 29 && $type <= 38) return variantBool((value as never as { value: { values(): readonly (number | string | boolean | null | Variant | object)[] } }).value.values().length > 0);",
        "    if ($type === 24) return variantBool((value as never as { $scriptNull?: boolean }).$scriptNull !== true);",
        "    if ($type === 25) return variantBool((value as never as { $callable?: object }).$callable !== undefined);",
        "    if ($type === 26) return variantBool((value as never as { $signal?: object }).$signal !== undefined);",
        "    if ($type === 23) return variantBool((value as never as { $rid?: number }).$rid !== 0);",
        "    if ($type === 20) { const $c = (value as never as { value: GdColor }).value; return variantBool($c.r !== 0 || $c.g !== 0 || $c.b !== 0 || $c.a !== 1); }",
        "    if ($type === 15) { const $q = (value as never as { value: GdQuaternion }).value; return variantBool($q.x !== 0 || $q.y !== 0 || $q.z !== 0 || $q.w !== 1); }",
        "    if ($type === 7) return variantBool(!(value as never as { value: GdRect2 }).value.equals(new GdRect2()));",
        "    if ($type === 8) return variantBool(!(value as never as { value: GdRect2i }).value.equals(new GdRect2i()));",
        "    if ($type === 14) return variantBool(!(value as never as { value: GdPlane }).value.equals(new GdPlane()));",
        "    if ($type === 11) return variantBool(!(value as never as { $transform2d: $GdTransform2D }).$transform2d.equals(new $GdTransform2D()));",
        "    if ($type === 16) return variantBool(!(value as never as { $mathValue: $GdAABB }).$mathValue.equals(new $GdAABB()));",
        "    if ($type === 17) return variantBool(!(value as never as { $mathValue: $GdBasis }).$mathValue.equals(new $GdBasis()));",
        "    if ($type === 18) return variantBool(!(value as never as { $mathValue: $GdTransform3D }).$mathValue.equals(new $GdTransform3D()));",
        "    if ($type === 19) return variantBool(!(value as never as { $mathValue: $GdProjection }).$mathValue.equals(new $GdProjection()));",
        "    return variantBool(true);",
        "  }",
        "  if (target === 2) {",
        "    if ($type === 0) return variantInt(0);",
        "    if ($type === 1) return variantInt((value as never as { value: boolean }).value ? 1 : 0);",
        "    if ($type === 2) return variantInt((value as never as { value: number }).value);",
        "    if ($type === 3) return variantInt(Math.trunc((value as never as { value: number }).value));",
        "    if ($type === 4) return variantInt($gdStringToInt((value as never as { value: string }).value));",
        "    return variantInt(0);",
        "  }",
        "  if (target === 3) {",
        "    if ($type === 0) return variantFloat(0);",
        "    if ($type === 1) return variantFloat((value as never as { value: boolean }).value ? 1 : 0);",
        "    if ($type === 2 || $type === 3) return variantFloat((value as never as { value: number }).value);",
        "    if ($type === 4) return variantFloat($gdStringToFloat((value as never as { value: string }).value));",
        "    return variantFloat(0);",
        "  }",
        "  if (target === 4) return variantString(variantToPrint(value));",
        "  if (target === 21) {",
        "    if ($type === 4 || $type === 21) return ({ kind: \"string\", value: (value as never as { value: string }).value, $stringKind: \"stringName\" } as never as Variant);",
        "    return ({ kind: \"string\", value: \"\", $stringKind: \"stringName\" } as never as Variant);",
        "  }",
        "  if (target === 22) {",
        "    if ($type === 4 || $type === 22) return ({ kind: \"string\", value: (value as never as { value: string }).value, $stringKind: \"nodePath\" } as never as Variant);",
        "    return ({ kind: \"string\", value: \"\", $stringKind: \"nodePath\" } as never as Variant);",
        "  }",
        "  if (target === 5) {",
        "    if ($type === 5 || $type === 6 || $type === 9 || $type === 10 || $type === 12 || $type === 13) {",
        "      const $v = (value as never as { value: { x: number; y: number } }).value;",
        "      return ({ kind: \"vector2\", value: new GdVector2($v.x, $v.y) } as never as Variant);",
        "    }",
        "    return ({ kind: \"vector2\", value: new GdVector2() } as never as Variant);",
        "  }",
        "  if (target === 6) {",
        "    if ($type === 5 || $type === 6 || $type === 9 || $type === 10 || $type === 12 || $type === 13) {",
        "      const $v = (value as never as { value: { x: number; y: number } }).value;",
        "      return ({ kind: \"vector2i\", value: new GdVector2i($v.x, $v.y) } as never as Variant);",
        "    }",
        "    return ({ kind: \"vector2i\", value: new GdVector2i() } as never as Variant);",
        "  }",
        "  if (target === 7) {",
        "    if ($type === 7) return ({ kind: \"rect2\", value: (value as never as { value: GdRect2 }).value.copy() } as never as Variant);",
        "    if ($type === 8) {",
        "      const $r = (value as never as { value: GdRect2i }).value;",
        "      const $p = $r.getPosition();",
        "      const $s = $r.getSize();",
        "      return ({ kind: \"rect2\", value: new GdRect2($p.x, $p.y, $s.x, $s.y) } as never as Variant);",
        "    }",
        "    return ({ kind: \"rect2\", value: new GdRect2() } as never as Variant);",
        "  }",
        "  if (target === 8) {",
        "    if ($type === 8) return ({ kind: \"rect2i\", value: (value as never as { value: GdRect2i }).value.copy() } as never as Variant);",
        "    if ($type === 7) {",
        "      const $r = (value as never as { value: GdRect2 }).value;",
        "      const $p = $r.getPosition();",
        "      const $s = $r.getSize();",
        "      return ({ kind: \"rect2i\", value: new GdRect2i($p.x, $p.y, $s.x, $s.y) } as never as Variant);",
        "    }",
        "    return ({ kind: \"rect2i\", value: new GdRect2i() } as never as Variant);",
        "  }",
        "  if (target === 9) {",
        "    if ($type === 5 || $type === 6 || $type === 9 || $type === 10 || $type === 12 || $type === 13) {",
        "      const $v = (value as never as { value: { x: number; y: number; z?: number } }).value;",
        "      return ({ kind: \"vector3\", value: new GdVector3($v.x, $v.y, $v.z ?? 0) } as never as Variant);",
        "    }",
        "    return ({ kind: \"vector3\", value: new GdVector3() } as never as Variant);",
        "  }",
        "  if (target === 10) {",
        "    if ($type === 5 || $type === 6 || $type === 9 || $type === 10 || $type === 12 || $type === 13) {",
        "      const $v = (value as never as { value: { x: number; y: number; z?: number } }).value;",
        "      return ({ kind: \"vector3i\", value: new GdVector3i($v.x, $v.y, $v.z ?? 0) } as never as Variant);",
        "    }",
        "    return ({ kind: \"vector3i\", value: new GdVector3i() } as never as Variant);",
        "  }",
        "  if (target === 11) {",
        "    if ($type === 11) return $gdTypeConvertTransform2D((value as never as { $transform2d: $GdTransform2D }).$transform2d.copy());",
        "    if ($type === 18) {",
        "      const $t = (value as never as { $mathValue: $GdTransform3D }).$mathValue;",
        "      return $gdTypeConvertTransform2D(new $GdTransform2D(new GdVector2($t.basis.x.x, $t.basis.x.y), new GdVector2($t.basis.y.x, $t.basis.y.y), new GdVector2($t.origin.x, $t.origin.y)));",
        "    }",
        "    return $gdTypeConvertTransform2D(new $GdTransform2D());",
        "  }",
        "  if (target === 12) {",
        "    if ($type === 5 || $type === 6 || $type === 9 || $type === 10 || $type === 12 || $type === 13) {",
        "      const $v = (value as never as { value: { x: number; y: number; z?: number; w?: number } }).value;",
        "      return ({ kind: \"vector4\", value: new GdVector4($v.x, $v.y, $v.z ?? 0, $v.w ?? 0) } as never as Variant);",
        "    }",
        "    return ({ kind: \"vector4\", value: new GdVector4() } as never as Variant);",
        "  }",
        "  if (target === 13) {",
        "    if ($type === 5 || $type === 6 || $type === 9 || $type === 10 || $type === 12 || $type === 13) {",
        "      const $v = (value as never as { value: { x: number; y: number; z?: number; w?: number } }).value;",
        "      return ({ kind: \"vector4i\", value: new GdVector4i($v.x, $v.y, $v.z ?? 0, $v.w ?? 0) } as never as Variant);",
        "    }",
        "    return ({ kind: \"vector4i\", value: new GdVector4i() } as never as Variant);",
        "  }",
        "  if (target === 14) {",
        "    if ($type === 14) return ({ kind: \"plane\", value: (value as never as { value: GdPlane }).value.copy() } as never as Variant);",
        "    return ({ kind: \"plane\", value: new GdPlane() } as never as Variant);",
        "  }",
        "  if (target === 15) {",
        "    if ($type === 15) return ({ kind: \"quaternion\", value: (value as never as { value: GdQuaternion }).value.copy() } as never as Variant);",
        "    if ($type === 17) return ({ kind: \"quaternion\", value: (value as never as { $mathValue: $GdBasis }).$mathValue.getRotationQuaternion() } as never as Variant);",
        "    if ($type === 18) return ({ kind: \"quaternion\", value: (value as never as { $mathValue: $GdTransform3D }).$mathValue.basis.getRotationQuaternion() } as never as Variant);",
        "    return ({ kind: \"quaternion\", value: new GdQuaternion() } as never as Variant);",
        "  }",
        "  if (target === 16) {",
        "    if ($type === 16) return $gdTypeConvertAABB((value as never as { $mathValue: $GdAABB }).$mathValue.copy());",
        "    return $gdTypeConvertAABB(new $GdAABB());",
        "  }",
        "  if (target === 17) {",
        "    if ($type === 17) return $gdTypeConvertBasis((value as never as { $mathValue: $GdBasis }).$mathValue.copy());",
        "    if ($type === 15) return $gdTypeConvertBasis($GdBasis.fromQuaternion((value as never as { value: GdQuaternion }).value));",
        "    if ($type === 18) return $gdTypeConvertBasis((value as never as { $mathValue: $GdTransform3D }).$mathValue.basis.copy());",
        "    return $gdTypeConvertBasis(new $GdBasis());",
        "  }",
        "  if (target === 18) {",
        "    if ($type === 18) return $gdTypeConvertTransform3D((value as never as { $mathValue: $GdTransform3D }).$mathValue.copy());",
        "    if ($type === 17) return $gdTypeConvertTransform3D(new $GdTransform3D((value as never as { $mathValue: $GdBasis }).$mathValue.copy(), new GdVector3()));",
        "    if ($type === 15) return $gdTypeConvertTransform3D(new $GdTransform3D($GdBasis.fromQuaternion((value as never as { value: GdQuaternion }).value), new GdVector3()));",
        "    if ($type === 11) {",
        "      const $t = (value as never as { $transform2d: $GdTransform2D }).$transform2d;",
        "      return $gdTypeConvertTransform3D(new $GdTransform3D(new $GdBasis(new GdVector3($t.x.x, $t.x.y, 0), new GdVector3($t.y.x, $t.y.y, 0), new GdVector3(0, 0, 1)), new GdVector3($t.origin.x, $t.origin.y, 0)));",
        "    }",
        "    if ($type === 19) {",
        "      const $p = (value as never as { $mathValue: $GdProjection }).$mathValue;",
        "      return $gdTypeConvertTransform3D(new $GdTransform3D(new $GdBasis(new GdVector3($p.x.x, $p.x.y, $p.x.z), new GdVector3($p.y.x, $p.y.y, $p.y.z), new GdVector3($p.z.x, $p.z.y, $p.z.z)), new GdVector3($p.w.x, $p.w.y, $p.w.z)));",
        "    }",
        "    return $gdTypeConvertTransform3D(new $GdTransform3D());",
        "  }",
        "  if (target === 19) {",
        "    if ($type === 19) return $gdTypeConvertProjection((value as never as { $mathValue: $GdProjection }).$mathValue.copy());",
        "    if ($type === 18) {",
        "      const $t = (value as never as { $mathValue: $GdTransform3D }).$mathValue;",
        "      const $b = $t.basis;",
        "      return $gdTypeConvertProjection(new $GdProjection(new GdVector4($b.x.x, $b.x.y, $b.x.z, 0), new GdVector4($b.y.x, $b.y.y, $b.y.z, 0), new GdVector4($b.z.x, $b.z.y, $b.z.z, 0), new GdVector4($t.origin.x, $t.origin.y, $t.origin.z, 1)));",
        "    }",
        "    if ($type === 17) {",
        "      const $b = (value as never as { $mathValue: $GdBasis }).$mathValue;",
        "      return $gdTypeConvertProjection(new $GdProjection(new GdVector4($b.x.x, $b.x.y, $b.x.z, 0), new GdVector4($b.y.x, $b.y.y, $b.y.z, 0), new GdVector4($b.z.x, $b.z.y, $b.z.z, 0), new GdVector4(0, 0, 0, 1)));",
        "    }",
        "    if ($type === 15) {",
        "      const $b = $GdBasis.fromQuaternion((value as never as { value: GdQuaternion }).value);",
        "      return $gdTypeConvertProjection(new $GdProjection(new GdVector4($b.x.x, $b.x.y, $b.x.z, 0), new GdVector4($b.y.x, $b.y.y, $b.y.z, 0), new GdVector4($b.z.x, $b.z.y, $b.z.z, 0), new GdVector4(0, 0, 0, 1)));",
        "    }",
        "    if ($type === 11) {",
        "      const $t = (value as never as { $transform2d: $GdTransform2D }).$transform2d;",
        "      return $gdTypeConvertProjection(new $GdProjection(new GdVector4($t.x.x, $t.x.y, 0, 0), new GdVector4($t.y.x, $t.y.y, 0, 0), new GdVector4(0, 0, 1, 0), new GdVector4($t.origin.x, $t.origin.y, 0, 1)));",
        "    }",
        "    return $gdTypeConvertProjection(new $GdProjection());",
        "  }",
        "  if (target === 20) {",
        "    if ($type === 20) return ({ kind: \"color\", value: new GdColor((value as never as { value: GdColor }).value) } as never as Variant);",
        "    if ($type === 4) return ({ kind: \"color\", value: new GdColor((value as never as { value: string }).value) } as never as Variant);",
        "    if ($type === 2) return ({ kind: \"color\", value: GdColor.hex((value as never as { value: number }).value) } as never as Variant);",
        "    return ({ kind: \"color\", value: new GdColor() } as never as Variant);",
        "  }",
        "  if (target === 23) {",
        "    if ($type === 23) return value;",
        "    return ({ kind: \"json\", printValue: \"RID(0)\", jsonValue: \"null\", rawValue: null, $variantType: \"rid\", $typeCode: 23, $rid: 0 } as never as Variant);",
        "  }",
        "  if (target === 24) {",
        "    if ($type === 24) return value;",
        "    return ({ kind: \"json\", printValue: \"<Object#null>\", jsonValue: \"null\", rawValue: null, $typeCode: 24, $scriptNull: true } as never as Variant);",
        "  }",
        "  if (target === 25) {",
        "    if ($type === 25) return value;",
        "    return ({ kind: \"json\", printValue: \"null::null\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25 } as never as Variant);",
        "  }",
        "  if (target === 26) {",
        "    if ($type === 26) return value;",
        "    return ({ kind: \"json\", printValue: \"null::[signal]\", jsonValue: \"null\", rawValue: null, $variantType: \"signal\", $typeCode: 26 } as never as Variant);",
        "  }",
        "  if (target === 27) {",
        "    if ($type === 27) return value;",
        "    return ({ kind: \"dict\", value: new GdDict([], \"Variant\") } as never as Variant);",
        "  }",
        "  if (target === 28) {",
        "    if ($type === 28) return value;",
        "    return ({ kind: \"array\", value: new GdArray($gdTypeConvertArrayItems(value) as never, \"Variant\") } as never as Variant);",
        "  }",
        "  if (target >= 29 && target <= 38) {",
        "    const $items = $gdTypeConvertArrayItems(value);",
        "    if (target === 29) return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray($items.map((item) => ($gdTypeConvert(item, 2) as never as { value: number }).value)) } as never as Variant);",
        "    if (target === 30) return ({ kind: \"packed\", packedKind: \"int32\", value: new GdPackedInt32Array($items.map((item) => ($gdTypeConvert(item, 2) as never as { value: number }).value)) } as never as Variant);",
        "    if (target === 31) return ({ kind: \"packed\", packedKind: \"int64\", value: new GdPackedInt64Array($items.map((item) => ($gdTypeConvert(item, 2) as never as { value: number }).value)) } as never as Variant);",
        "    if (target === 32) return ({ kind: \"packed\", packedKind: \"float32\", value: new GdPackedFloat32Array($items.map((item) => ($gdTypeConvert(item, 3) as never as { value: number }).value)) } as never as Variant);",
        "    if (target === 33) return ({ kind: \"packed\", packedKind: \"float64\", value: new GdPackedFloat64Array($items.map((item) => ($gdTypeConvert(item, 3) as never as { value: number }).value)) } as never as Variant);",
        "    if (target === 34) return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray($items.map((item) => ($gdTypeConvert(item, 4) as never as { value: string }).value)) } as never as Variant);",
        "    if (target === 35) return ({ kind: \"packed\", packedKind: \"vector2\", value: new GdPackedVector2Array($items.map((item) => ($gdTypeConvert(item, 5) as never as { value: GdVector2 }).value)) } as never as Variant);",
        "    if (target === 36) return ({ kind: \"packed\", packedKind: \"vector3\", value: new GdPackedVector3Array($items.map((item) => ($gdTypeConvert(item, 9) as never as { value: GdVector3 }).value)) } as never as Variant);",
        "    if (target === 37) return ({ kind: \"packed\", packedKind: \"color\", value: new GdPackedColorArray($items.map((item) => ($gdTypeConvert(item, 20) as never as { value: GdColor }).value)) } as never as Variant);",
        "    return ({ kind: \"packed\", packedKind: \"vector4\", value: new GdPackedVector4Array($items.map((item) => ($gdTypeConvert(item, 12) as never as { value: GdVector4 }).value)) } as never as Variant);",
        "  }",
        "  return value;",
        "}",
      ]
    : [];
  const ridAllocateHelper = sets.ridAllocateHelper
    ? [
        "let $gdRidNextId = 1;",
        "function $gdRidAllocateId(): number {",
        "  const $id = $gdRidNextId;",
        "  $gdRidNextId += 1;",
        "  return $id;",
        "}",
        "",
      ]
    : [];
  const ridFromInt64Helper = sets.ridFromInt64Helper
    ? [
        "function $gdRidFromInt64(base: number): Variant {",
        "  const $id = Math.trunc(base);",
        "  return ({ kind: \"json\", printValue: \"RID(\" + String($id) + \")\", jsonValue: \"null\", rawValue: null, $variantType: \"rid\", $typeCode: 23, $rid: $id } as never as Variant);",
        "}",
        "",
      ]
    : [];
  const jsonNativeHelper = sets.jsonNativeHelper
    ? [
        "function $gdJsonTypeName(spec: string): string {",
        "  if (spec === \"int\") return \"int\";",
        "  if (spec === \"float\") return \"float\";",
        "  if (spec === \"String\") return \"String\";",
        "  if (spec === \"StringName\") return \"StringName\";",
        "  if (spec === \"NodePath\") return \"NodePath\";",
        "  if (spec === \"bool\") return \"bool\";",
        "  if (spec === \"null\") return \"Nil\";",
        "  if (spec === \"Callable\") return \"Callable\";",
        "  if (spec === \"Signal\") return \"Signal\";",
        "  if (spec === \"RID\") return \"RID\";",
        "  if (spec === \"FileAccess\") return \"FileAccess\";",
        "  if (spec === \"DirAccess\") return \"DirAccess\";",
        "  if (spec.startsWith(\"Array<\")) return \"Array\";",
        "  if (spec.startsWith(\"Dictionary<\")) return \"Dictionary\";",
        "  if (spec.startsWith(\"class:\")) return spec.slice(6);",
        "  if (spec.startsWith(\"math:\")) {",
        "    const $kind = spec.slice(5);",
        "    if ($kind === \"vector2\") return \"Vector2\";",
        "    if ($kind === \"vector2i\") return \"Vector2i\";",
        "    if ($kind === \"rect2\") return \"Rect2\";",
        "    if ($kind === \"rect2i\") return \"Rect2i\";",
        "    if ($kind === \"vector3\") return \"Vector3\";",
        "    if ($kind === \"vector3i\") return \"Vector3i\";",
        "    if ($kind === \"transform2d\") return \"Transform2D\";",
        "    if ($kind === \"vector4\") return \"Vector4\";",
        "    if ($kind === \"vector4i\") return \"Vector4i\";",
        "    if ($kind === \"plane\") return \"Plane\";",
        "    if ($kind === \"quaternion\") return \"Quaternion\";",
        "    if ($kind === \"aabb\") return \"AABB\";",
        "    if ($kind === \"basis\") return \"Basis\";",
        "    if ($kind === \"transform3d\") return \"Transform3D\";",
        "    if ($kind === \"projection\") return \"Projection\";",
        "    if ($kind === \"color\") return \"Color\";",
        "  }",
        "  if (spec.startsWith(\"packed:\")) {",
        "    const $kind = spec.slice(7);",
        "    if ($kind === \"byte\") return \"PackedByteArray\";",
        "    if ($kind === \"int32\") return \"PackedInt32Array\";",
        "    if ($kind === \"int64\") return \"PackedInt64Array\";",
        "    if ($kind === \"float32\") return \"PackedFloat32Array\";",
        "    if ($kind === \"float64\") return \"PackedFloat64Array\";",
        "    if ($kind === \"string\") return \"PackedStringArray\";",
        "    if ($kind === \"vector2\") return \"PackedVector2Array\";",
        "    if ($kind === \"vector3\") return \"PackedVector3Array\";",
        "    if ($kind === \"vector4\") return \"PackedVector4Array\";",
        "    if ($kind === \"color\") return \"PackedColorArray\";",
        "  }",
        "  return spec;",
        "}",
        "function $gdJsonTypeSpec(name: string): { spec: string; kind: string } | null {",
        "  if (name === \"Nil\" || name === \"null\") return { spec: \"\", kind: \"\" };",
        "  if (name === \"bool\") return { spec: \"bool\", kind: \"bool\" };",
        "  if (name === \"int\") return { spec: \"int\", kind: \"int\" };",
        "  if (name === \"float\") return { spec: \"float\", kind: \"float\" };",
        "  if (name === \"String\") return { spec: \"String\", kind: \"String\" };",
        "  if (name === \"StringName\") return { spec: \"StringName\", kind: \"String\" };",
        "  if (name === \"NodePath\") return { spec: \"NodePath\", kind: \"String\" };",
        "  if (name === \"Vector2\") return { spec: \"math:vector2\", kind: \"Variant\" };",
        "  if (name === \"Vector2i\") return { spec: \"math:vector2i\", kind: \"Variant\" };",
        "  if (name === \"Rect2\") return { spec: \"math:rect2\", kind: \"Variant\" };",
        "  if (name === \"Rect2i\") return { spec: \"math:rect2i\", kind: \"Variant\" };",
        "  if (name === \"Vector3\") return { spec: \"math:vector3\", kind: \"Variant\" };",
        "  if (name === \"Vector3i\") return { spec: \"math:vector3i\", kind: \"Variant\" };",
        "  if (name === \"Transform2D\") return { spec: \"math:transform2d\", kind: \"Variant\" };",
        "  if (name === \"Vector4\") return { spec: \"math:vector4\", kind: \"Variant\" };",
        "  if (name === \"Vector4i\") return { spec: \"math:vector4i\", kind: \"Variant\" };",
        "  if (name === \"Plane\") return { spec: \"math:plane\", kind: \"Variant\" };",
        "  if (name === \"Quaternion\") return { spec: \"math:quaternion\", kind: \"Variant\" };",
        "  if (name === \"AABB\") return { spec: \"math:aabb\", kind: \"Variant\" };",
        "  if (name === \"Basis\") return { spec: \"math:basis\", kind: \"Variant\" };",
        "  if (name === \"Transform3D\") return { spec: \"math:transform3d\", kind: \"Variant\" };",
        "  if (name === \"Projection\") return { spec: \"math:projection\", kind: \"Variant\" };",
        "  if (name === \"Color\") return { spec: \"math:color\", kind: \"Variant\" };",
        "  if (name === \"PackedByteArray\") return { spec: \"packed:byte\", kind: \"Variant\" };",
        "  if (name === \"PackedInt32Array\") return { spec: \"packed:int32\", kind: \"Variant\" };",
        "  if (name === \"PackedInt64Array\") return { spec: \"packed:int64\", kind: \"Variant\" };",
        "  if (name === \"PackedFloat32Array\") return { spec: \"packed:float32\", kind: \"Variant\" };",
        "  if (name === \"PackedFloat64Array\") return { spec: \"packed:float64\", kind: \"Variant\" };",
        "  if (name === \"PackedStringArray\") return { spec: \"packed:string\", kind: \"Variant\" };",
        "  if (name === \"PackedVector2Array\") return { spec: \"packed:vector2\", kind: \"Variant\" };",
        "  if (name === \"PackedVector3Array\") return { spec: \"packed:vector3\", kind: \"Variant\" };",
        "  if (name === \"PackedVector4Array\") return { spec: \"packed:vector4\", kind: \"Variant\" };",
        "  if (name === \"PackedColorArray\") return { spec: \"packed:color\", kind: \"Variant\" };",
        "  if (name === \"Array\") return { spec: \"Array<>\", kind: \"Variant\" };",
        "  if (name === \"Dictionary\") return { spec: \"Dictionary<,>\", kind: \"Variant\" };",
        "  if (name === \"Callable\") return { spec: \"Callable\", kind: \"Variant\" };",
        "  if (name === \"Signal\") return { spec: \"Signal\", kind: \"Variant\" };",
        "  if (name === \"RID\") return { spec: \"RID\", kind: \"Variant\" };",
        "  if (name === \"Object\") return { spec: \"class:Object\", kind: \"Variant\" };",
        "  return null;",
        "}",
        "function $gdJsonDecodeContainerType(name: string, allowObjects: boolean): { spec: string; kind: string } | null {",
        "  const $mapped = $gdJsonTypeSpec(name);",
        "  if ($mapped === null) return null;",
        "  if ($mapped.spec.startsWith(\"class:\") && !allowObjects) return null;",
        "  return $mapped;",
        "}",
        "function $gdJsonTypingKind(spec: string): string {",
        "  if (spec === \"int\") return \"int\";",
        "  if (spec === \"float\") return \"float\";",
        "  if (spec === \"String\" || spec === \"StringName\" || spec === \"NodePath\") return \"String\";",
        "  if (spec === \"bool\") return \"bool\";",
        "  if (spec === \"null\") return \"null\";",
        "  return \"Variant\";",
        "}",
        "function $gdJsonMathVariant(kind: string, value: object): Variant {",
        "  if (kind === \"transform2d\") {",
        "    const $meta = value as never as { toPrintString(): string };",
        "    return ({ kind: \"json\", printValue: $meta.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"transform2d\", $typeCode: 11, $transform2d: value } as never as Variant);",
        "  }",
        "  if (kind === \"basis\" || kind === \"aabb\" || kind === \"transform3d\" || kind === \"projection\") {",
        "    const $meta = value as never as { toPrintString(): string };",
        "    const $code = kind === \"aabb\" ? 16 : kind === \"basis\" ? 17 : kind === \"transform3d\" ? 18 : 19;",
        "    return ({ kind: \"json\", printValue: $meta.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: kind, $typeCode: $code, $mathValue: value } as never as Variant);",
        "  }",
        "  return ({ kind: kind, value: value } as never as Variant);",
        "}",
        "function $gdJsonDecodeMathKey(kind: string, key: string): Variant | null {",
        "  const $parts = key.split(\",\");",
        "  const $p = (index: number): number => Number($parts[index] ?? 0);",
        "  if (kind === \"vector2\") return $gdJsonMathVariant(\"vector2\", new GdVector2($p(0), $p(1)));",
        "  if (kind === \"vector2i\") return $gdJsonMathVariant(\"vector2i\", new GdVector2i($p(0), $p(1)));",
        "  if (kind === \"vector3\") return $gdJsonMathVariant(\"vector3\", new GdVector3($p(0), $p(1), $p(2)));",
        "  if (kind === \"vector3i\") return $gdJsonMathVariant(\"vector3i\", new GdVector3i($p(0), $p(1), $p(2)));",
        "  if (kind === \"vector4\") return $gdJsonMathVariant(\"vector4\", new GdVector4($p(0), $p(1), $p(2), $p(3)));",
        "  if (kind === \"vector4i\") return $gdJsonMathVariant(\"vector4i\", new GdVector4i($p(0), $p(1), $p(2), $p(3)));",
        "  if (kind === \"color\") return $gdJsonMathVariant(\"color\", new GdColor($p(0), $p(1), $p(2), $p(3)));",
        "  if (kind === \"plane\") return $gdJsonMathVariant(\"plane\", new GdPlane($p(0), $p(1), $p(2), $p(3)));",
        "  if (kind === \"quaternion\") return $gdJsonMathVariant(\"quaternion\", new GdQuaternion($p(0), $p(1), $p(2), $p(3)));",
        "  if (kind === \"rect2\") return $gdJsonMathVariant(\"rect2\", new GdRect2($p(0), $p(1), $p(2), $p(3)));",
        "  if (kind === \"rect2i\") return $gdJsonMathVariant(\"rect2i\", new GdRect2i($p(0), $p(1), $p(2), $p(3)));",
        "  if (kind === \"transform2d\") return $gdJsonMathVariant(\"transform2d\", new $GdTransform2D(new GdVector2($p(0), $p(1)), new GdVector2($p(2), $p(3)), new GdVector2($p(4), $p(5))));",
        "  if (kind === \"basis\") return $gdJsonMathVariant(\"basis\", $GdBasis.fromKeyString(key));",
        "  if (kind === \"aabb\") return $gdJsonMathVariant(\"aabb\", $GdAABB.fromKeyString(key));",
        "  if (kind === \"transform3d\") return $gdJsonMathVariant(\"transform3d\", $GdTransform3D.fromKeyString(key));",
        "  if (kind === \"projection\") return $gdJsonMathVariant(\"projection\", $GdProjection.fromKeyString(key));",
        "  return null;",
        "}",
        "function $gdJsonEncodeMathKey(kind: string, value: Variant): string {",
        "  if (kind === \"transform2d\") {",
        "    const $m = (value as never as { $transform2d?: { x: { x: number; y: number }; y: { x: number; y: number }; origin: { x: number; y: number } } }).$transform2d;",
        "    if ($m === undefined) return \"\";",
        "    return [$m.x.x, $m.x.y, $m.y.x, $m.y.y, $m.origin.x, $m.origin.y].map(String).join(\",\");",
        "  }",
        "  if (kind === \"basis\" || kind === \"transform3d\" || kind === \"aabb\" || kind === \"projection\") {",
        "    const $m = (value as never as { $mathValue?: { toKeyString(): string } }).$mathValue;",
        "    return $m === undefined ? \"\" : $m.toKeyString();",
        "  }",
        "  const $m = (value as never as { value?: { x?: number; y?: number; z?: number; w?: number; r?: number; g?: number; b?: number; a?: number; normal?: { x: number; y: number; z: number }; d?: number; getPosition?: () => { x: number; y: number }; getSize?: () => { x: number; y: number } } }).value;",
        "  if ($m === undefined) return \"\";",
        "  const $n = (item: number | undefined): string => String(item ?? 0);",
        "  if (kind === \"vector2\" || kind === \"vector2i\") return [$n($m.x), $n($m.y)].join(\",\");",
        "  if (kind === \"vector3\" || kind === \"vector3i\") return [$n($m.x), $n($m.y), $n($m.z)].join(\",\");",
        "  if (kind === \"vector4\" || kind === \"vector4i\") return [$n($m.x), $n($m.y), $n($m.z), $n($m.w)].join(\",\");",
        "  if (kind === \"color\") return [$n($m.r), $n($m.g), $n($m.b), $n($m.a)].join(\",\");",
        "  if (kind === \"quaternion\") return [$n($m.x), $n($m.y), $n($m.z), $n($m.w)].join(\",\");",
        "  if (kind === \"plane\" && $m.normal !== undefined) return [$n($m.normal.x), $n($m.normal.y), $n($m.normal.z), $n($m.d)].join(\",\");",
        "  if ((kind === \"rect2\" || kind === \"rect2i\") && $m.getPosition !== undefined && $m.getSize !== undefined) {",
        "    const $p = $m.getPosition();",
        "    const $s = $m.getSize();",
        "    return [$n($p.x), $n($p.y), $n($s.x), $n($s.y)].join(\",\");",
        "  }",
        "  return \"\";",
        "}",
        "function $gdJsonFloatArgs(values: readonly number[]): GdArray {",
        "  return new GdArray(values.map((item) => variantFloat(item)));",
        "}",
        "function $gdJsonIntArgs(values: readonly number[]): GdArray {",
        "  return new GdArray(values.map((item) => variantInt(Math.trunc(item))));",
        "}",
        "function $gdJsonStringArgs(values: readonly string[]): GdArray {",
        "  return new GdArray(values.map((item) => variantString(item)));",
        "}",
        "function $gdJsonNativeObject(typeName: string, args: GdArray | null, extra: readonly (readonly [string, string])[] = []): Variant {",
        "  const $entries: [string, GdElement][] = [[\"type\", typeName]];",
        "  for (const $item of extra) $entries.push([$item[0], $item[1]]);",
        "  if (args !== null) $entries.push([\"args\", args]);",
        "  return ({ kind: \"dict\", value: new GdDict($entries) } as never as Variant);",
        "}",
        "function $gdJsonBoxString(text: string, spec: string): Variant {",
        "  if (spec === \"StringName\") return ({ kind: \"string\", value: text, $stringKind: \"stringName\" } as never as Variant);",
        "  if (spec === \"NodePath\") return ({ kind: \"string\", value: text, $stringKind: \"nodePath\" } as never as Variant);",
        "  return variantString(text);",
        "}",
        "function $gdJsonBox(raw: GdElement | undefined, spec: string = \"\"): Variant {",
        "  if (raw !== null && raw !== undefined && typeof raw === \"object\" && \"kind\" in raw) return raw as never as Variant;",
        "  if (spec === \"null\") return variantNull();",
        "  if (raw === null || raw === undefined) {",
        "    if (spec === \"int\") return variantInt(0);",
        "    if (spec === \"float\") return variantFloat(0);",
        "    if (spec === \"String\" || spec === \"StringName\" || spec === \"NodePath\") return $gdJsonBoxString(\"\", spec);",
        "    if (spec === \"bool\") return variantBool(false);",
        "    return variantNull();",
        "  }",
        "  if (typeof raw === \"number\") {",
        "    if (spec === \"int\") return variantInt(Math.trunc(raw));",
        "    if (spec === \"float\") return variantFloat(raw);",
        "    if (spec === \"bool\") return variantBool(raw !== 0);",
        "    if (spec === \"String\" || spec === \"StringName\" || spec === \"NodePath\") return $gdJsonBoxString(String(raw), spec);",
        "    return Number.isInteger(raw) ? variantInt(raw) : variantFloat(raw);",
        "  }",
        "  if (typeof raw === \"string\") {",
        "    if (spec.startsWith(\"math:\")) {",
        "      const $math = $gdJsonDecodeMathKey(spec.slice(5), raw);",
        "      if ($math !== null) return $math;",
        "    }",
        "    return $gdJsonBoxString(raw, spec);",
        "  }",
        "  if (typeof raw === \"boolean\") {",
        "    if (spec === \"int\") return variantInt(raw ? 1 : 0);",
        "    if (spec === \"float\") return variantFloat(raw ? 1 : 0);",
        "    if (spec === \"String\" || spec === \"StringName\" || spec === \"NodePath\") return $gdJsonBoxString(raw ? \"true\" : \"false\", spec);",
        "    return variantBool(raw);",
        "  }",
        "  if (typeof raw === \"function\") {",
        "    const $fnName = (raw as never as { $gdName?: string }).$gdName;",
        "    return ({ kind: \"json\", printValue: ($fnName === undefined ? \"<anonymous lambda>\" : $fnName) + \"(lambda)\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25, $callable: raw } as never as Variant);",
        "  }",
        "  const $object = raw as never as object;",
        "  if ($object instanceof GdArray) return ({ kind: \"array\", value: $object } as never as Variant);",
        "  if ($object instanceof GdDict) return ({ kind: \"dict\", value: $object } as never as Variant);",
        "  if ($object instanceof GdVector2) return $gdJsonMathVariant(\"vector2\", $object);",
        "  if ($object instanceof GdVector2i) return $gdJsonMathVariant(\"vector2i\", $object);",
        "  if ($object instanceof GdVector3) return $gdJsonMathVariant(\"vector3\", $object);",
        "  if ($object instanceof GdVector3i) return $gdJsonMathVariant(\"vector3i\", $object);",
        "  if ($object instanceof GdVector4) return $gdJsonMathVariant(\"vector4\", $object);",
        "  if ($object instanceof GdVector4i) return $gdJsonMathVariant(\"vector4i\", $object);",
        "  if ($object instanceof GdRect2) return $gdJsonMathVariant(\"rect2\", $object);",
        "  if ($object instanceof GdRect2i) return $gdJsonMathVariant(\"rect2i\", $object);",
        "  if ($object instanceof GdColor) return $gdJsonMathVariant(\"color\", $object);",
        "  if ($object instanceof GdPlane) return $gdJsonMathVariant(\"plane\", $object);",
        "  if ($object instanceof GdQuaternion) return $gdJsonMathVariant(\"quaternion\", $object);",
        "  if ($object instanceof $GdTransform2D) return $gdJsonMathVariant(\"transform2d\", $object);",
        "  if ($object instanceof $GdBasis) return $gdJsonMathVariant(\"basis\", $object);",
        "  if ($object instanceof $GdAABB) return $gdJsonMathVariant(\"aabb\", $object);",
        "  if ($object instanceof $GdTransform3D) return $gdJsonMathVariant(\"transform3d\", $object);",
        "  if ($object instanceof $GdProjection) return $gdJsonMathVariant(\"projection\", $object);",
        "  if ($object instanceof GdPackedByteArray) return ({ kind: \"packed\", packedKind: \"byte\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedInt32Array) return ({ kind: \"packed\", packedKind: \"int32\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedInt64Array) return ({ kind: \"packed\", packedKind: \"int64\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedFloat32Array) return ({ kind: \"packed\", packedKind: \"float32\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedFloat64Array) return ({ kind: \"packed\", packedKind: \"float64\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedStringArray) return ({ kind: \"packed\", packedKind: \"string\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedVector2Array) return ({ kind: \"packed\", packedKind: \"vector2\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedVector3Array) return ({ kind: \"packed\", packedKind: \"vector3\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedVector4Array) return ({ kind: \"packed\", packedKind: \"vector4\", value: $object } as never as Variant);",
        "  if ($object instanceof GdPackedColorArray) return ({ kind: \"packed\", packedKind: \"color\", value: $object } as never as Variant);",
        "  return ({ kind: \"json\", printValue: \"<Object#null>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $object } as never as Variant);",
        "}",
        "function $gdJsonFromNative(value: Variant, fullObjects: boolean = false): Variant {",
        "  if (value.kind === \"null\" || value.kind === \"bool\") return value;",
        "  if (value.kind === \"int\") return variantString(\"i:\" + String(value.value));",
        "  if (value.kind === \"float\") return variantString(\"f:\" + gdFormatFloat(value.value));",
        "  if (value.kind === \"string\") {",
        "    const $stringKind = (value as never as { $stringKind?: string }).$stringKind;",
        "    if ($stringKind === \"stringName\") return variantString(\"sn:\" + value.value);",
        "    if ($stringKind === \"nodePath\") return variantString(\"np:\" + value.value);",
        "    return variantString(\"s:\" + value.value);",
        "  }",
        "  if (value.kind === \"vector2\") { const $v = value.value; return $gdJsonNativeObject(\"Vector2\", $gdJsonFloatArgs([$v.x, $v.y])); }",
        "  if (value.kind === \"vector2i\") { const $v = value.value; return $gdJsonNativeObject(\"Vector2i\", $gdJsonIntArgs([$v.x, $v.y])); }",
        "  if (value.kind === \"rect2\") { const $v = value.value; const $p = $v.getPosition(); const $s = $v.getSize(); return $gdJsonNativeObject(\"Rect2\", $gdJsonFloatArgs([$p.x, $p.y, $s.x, $s.y])); }",
        "  if (value.kind === \"rect2i\") { const $v = value.value; const $p = $v.getPosition(); const $s = $v.getSize(); return $gdJsonNativeObject(\"Rect2i\", $gdJsonIntArgs([$p.x, $p.y, $s.x, $s.y])); }",
        "  if (value.kind === \"vector3\") { const $v = value.value; return $gdJsonNativeObject(\"Vector3\", $gdJsonFloatArgs([$v.x, $v.y, $v.z])); }",
        "  if (value.kind === \"vector3i\") { const $v = value.value; return $gdJsonNativeObject(\"Vector3i\", $gdJsonIntArgs([$v.x, $v.y, $v.z])); }",
        "  if (value.kind === \"vector4\") { const $v = value.value; return $gdJsonNativeObject(\"Vector4\", $gdJsonFloatArgs([$v.x, $v.y, $v.z, $v.w])); }",
        "  if (value.kind === \"vector4i\") { const $v = value.value; return $gdJsonNativeObject(\"Vector4i\", $gdJsonIntArgs([$v.x, $v.y, $v.z, $v.w])); }",
        "  if (value.kind === \"plane\") { const $v = value.value; return $gdJsonNativeObject(\"Plane\", $gdJsonFloatArgs([$v.normal.x, $v.normal.y, $v.normal.z, $v.d])); }",
        "  if (value.kind === \"quaternion\") { const $v = value.value; return $gdJsonNativeObject(\"Quaternion\", $gdJsonFloatArgs([$v.x, $v.y, $v.z, $v.w])); }",
        "  if (value.kind === \"color\") { const $v = value.value; return $gdJsonNativeObject(\"Color\", $gdJsonFloatArgs([$v.r, $v.g, $v.b, $v.a])); }",
        "  if (value.kind === \"array\") {",
        "    const $meta = value.value as never as { $elementTyping?: string };",
        "    const $spec = $meta.$elementTyping ?? \"\";",
        "    if ($spec.startsWith(\"class:\") && !fullObjects) return variantNull();",
        "    const $items: Variant[] = [];",
        "    for (const $item of value.value.values()) {",
        "      $items.push($gdJsonFromNative($gdJsonBox($item, $spec), fullObjects));",
        "    }",
        "    const $args = new GdArray($items);",
        "    if ($spec === \"\") return ({ kind: \"array\", value: $args } as never as Variant);",
        "    return $gdJsonNativeObject(\"Array\", $args, [[\"elem_type\", $gdJsonTypeName($spec)]]);",
        "  }",
        "  if (value.kind === \"dict\") {",
        "    const $dict = value.value;",
        "    const $meta = $dict as never as { $keyTyping?: string; $valueTyping?: string };",
        "    const $keySpec = $meta.$keyTyping ?? \"\";",
        "    const $valueSpec = $meta.$valueTyping ?? \"\";",
        "    if (($keySpec.startsWith(\"class:\") || $valueSpec.startsWith(\"class:\")) && !fullObjects) return variantNull();",
        "    const $items: Variant[] = [];",
        "    for (const $key of $dict.keys()) {",
        "      const $keyMeta = $key !== null && typeof $key === \"object\" ? ($key as never as { $variant?: Variant }).$variant : undefined;",
        "      if ($keyMeta !== undefined) $items.push($gdJsonFromNative($keyMeta, fullObjects));",
        "      else $items.push($gdJsonFromNative($gdJsonBox($key as never as GdElement, $keySpec), fullObjects));",
        "      $items.push($gdJsonFromNative($gdJsonBox($dict.get($key), $valueSpec), fullObjects));",
        "    }",
        "    const $extra: [string, string][] = [];",
        "    if ($keySpec !== \"\") $extra.push([\"key_type\", $gdJsonTypeName($keySpec)]);",
        "    if ($valueSpec !== \"\") $extra.push([\"value_type\", $gdJsonTypeName($valueSpec)]);",
        "    return $gdJsonNativeObject(\"Dictionary\", new GdArray($items), $extra);",
        "  }",
        "  if (value.kind === \"packed\") {",
        "    const $kind = value.packedKind;",
        "    const $raw = value.value as never as { values(): readonly (number | string | object)[] };",
        "    const $vals = $raw.values();",
        "    if ($kind === \"byte\") return $gdJsonNativeObject(\"PackedByteArray\", $gdJsonIntArgs($vals as never as readonly number[]));",
        "    if ($kind === \"int32\") return $gdJsonNativeObject(\"PackedInt32Array\", $gdJsonIntArgs($vals as never as readonly number[]));",
        "    if ($kind === \"int64\") return $gdJsonNativeObject(\"PackedInt64Array\", $gdJsonIntArgs($vals as never as readonly number[]));",
        "    if ($kind === \"float32\") return $gdJsonNativeObject(\"PackedFloat32Array\", $gdJsonFloatArgs($vals as never as readonly number[]));",
        "    if ($kind === \"float64\") return $gdJsonNativeObject(\"PackedFloat64Array\", $gdJsonFloatArgs($vals as never as readonly number[]));",
        "    if ($kind === \"string\") return $gdJsonNativeObject(\"PackedStringArray\", $gdJsonStringArgs($vals as never as readonly string[]));",
        "    if ($kind === \"vector2\") {",
        "      const $flat: number[] = [];",
        "      for (const $item of $vals as never as readonly GdVector2[]) $flat.push($item.x, $item.y);",
        "      return $gdJsonNativeObject(\"PackedVector2Array\", $gdJsonFloatArgs($flat));",
        "    }",
        "    if ($kind === \"vector3\") {",
        "      const $flat: number[] = [];",
        "      for (const $item of $vals as never as readonly GdVector3[]) $flat.push($item.x, $item.y, $item.z);",
        "      return $gdJsonNativeObject(\"PackedVector3Array\", $gdJsonFloatArgs($flat));",
        "    }",
        "    if ($kind === \"vector4\") {",
        "      const $flat: number[] = [];",
        "      for (const $item of $vals as never as readonly GdVector4[]) $flat.push($item.x, $item.y, $item.z, $item.w);",
        "      return $gdJsonNativeObject(\"PackedVector4Array\", $gdJsonFloatArgs($flat));",
        "    }",
        "    if ($kind === \"color\") {",
        "      const $flat: number[] = [];",
        "      for (const $item of $vals as never as readonly GdColor[]) $flat.push($item.r, $item.g, $item.b, $item.a);",
        "      return $gdJsonNativeObject(\"PackedColorArray\", $gdJsonFloatArgs($flat));",
        "    }",
        "    return variantNull();",
        "  }",
        "  if (value.kind === \"json\") {",
        "    const $meta = value as never as { $variantType?: string; $transform2d?: object; $mathValue?: object };",
        "    if ($meta.$variantType === \"transform2d\" && $meta.$transform2d !== undefined) {",
        "      const $t = $meta.$transform2d as never as { x: GdVector2; y: GdVector2; origin: GdVector2 };",
        "      return $gdJsonNativeObject(\"Transform2D\", $gdJsonFloatArgs([$t.x.x, $t.x.y, $t.y.x, $t.y.y, $t.origin.x, $t.origin.y]));",
        "    }",
        "    if ($meta.$variantType === \"basis\" && $meta.$mathValue !== undefined) {",
        "      const $b = $meta.$mathValue as never as { x: GdVector3; y: GdVector3; z: GdVector3 };",
        "      return $gdJsonNativeObject(\"Basis\", $gdJsonFloatArgs([$b.x.x, $b.x.y, $b.x.z, $b.y.x, $b.y.y, $b.y.z, $b.z.x, $b.z.y, $b.z.z]));",
        "    }",
        "    if ($meta.$variantType === \"aabb\" && $meta.$mathValue !== undefined) {",
        "      const $b = $meta.$mathValue as never as { position: GdVector3; size: GdVector3 };",
        "      return $gdJsonNativeObject(\"AABB\", $gdJsonFloatArgs([$b.position.x, $b.position.y, $b.position.z, $b.size.x, $b.size.y, $b.size.z]));",
        "    }",
        "    if ($meta.$variantType === \"transform3d\" && $meta.$mathValue !== undefined) {",
        "      const $t = $meta.$mathValue as never as { basis: { x: GdVector3; y: GdVector3; z: GdVector3 }; origin: GdVector3 };",
        "      return $gdJsonNativeObject(\"Transform3D\", $gdJsonFloatArgs([$t.basis.x.x, $t.basis.x.y, $t.basis.x.z, $t.basis.y.x, $t.basis.y.y, $t.basis.y.z, $t.basis.z.x, $t.basis.z.y, $t.basis.z.z, $t.origin.x, $t.origin.y, $t.origin.z]));",
        "    }",
        "    if ($meta.$variantType === \"projection\" && $meta.$mathValue !== undefined) {",
        "      const $p = $meta.$mathValue as never as { x: GdVector4; y: GdVector4; z: GdVector4; w: GdVector4 };",
        "      return $gdJsonNativeObject(\"Projection\", $gdJsonFloatArgs([$p.x.x, $p.x.y, $p.x.z, $p.x.w, $p.y.x, $p.y.y, $p.y.z, $p.y.w, $p.z.x, $p.z.y, $p.z.z, $p.z.w, $p.w.x, $p.w.y, $p.w.z, $p.w.w]));",
        "    }",
        "    if ($meta.$variantType === \"rid\") return $gdJsonNativeObject(\"RID\", null);",
        "    if ($meta.$variantType === \"callable\") return $gdJsonNativeObject(\"Callable\", null);",
        "    if ($meta.$variantType === \"signal\") return $gdJsonNativeObject(\"Signal\", null);",
        "    if ($meta.$variantType === \"object\") return variantNull();",
        "    if ($meta.$variantType === undefined) return $gdJsonFromNative($gdJsonBox(value.rawValue, \"\"), fullObjects);",
        "  }",
        "  return variantNull();",
        "}",
        "function $gdJsonRawValue(dict: GdDict, key: string): GdElement | undefined {",
        "  return dict.has(key) ? dict.get(key) : undefined;",
        "}",
        "function $gdJsonAsString(raw: GdElement | undefined): string | null {",
        "  if (typeof raw === \"string\") return raw;",
        "  if (raw !== null && raw !== undefined && typeof raw === \"object\") {",
        "    const $value = raw as never as Variant;",
        "    if ($value.kind === \"string\") return $value.value;",
        "  }",
        "  return null;",
        "}",
        "function $gdJsonAsArray(raw: GdElement | undefined): GdArray | null {",
        "  if (raw instanceof GdArray) return raw;",
        "  if (raw !== null && raw !== undefined && typeof raw === \"object\") {",
        "    const $value = raw as never as Variant;",
        "    if ($value.kind === \"array\") return $value.value;",
        "  }",
        "  return null;",
        "}",
        "function $gdJsonGetString(dict: GdDict, key: string): string | null {",
        "  return $gdJsonAsString($gdJsonRawValue(dict, key));",
        "}",
        "function $gdJsonGetArgs(dict: GdDict): GdArray | null {",
        "  return $gdJsonAsArray($gdJsonRawValue(dict, \"args\"));",
        "}",
        "function $gdJsonRawFloat(raw: GdElement | undefined): number {",
        "  if (typeof raw === \"number\") return raw;",
        "  if (typeof raw === \"boolean\") return raw ? 1 : 0;",
        "  if (raw === null || raw === undefined) return 0;",
        "  if (typeof raw === \"string\") return $gdStringToFloat(raw);",
        "  const $value = raw as never as Variant;",
        "  if ($value.kind === \"int\" || $value.kind === \"float\") return $value.value;",
        "  if ($value.kind === \"string\") return $gdStringToFloat($value.value);",
        "  if ($value.kind === \"bool\") return $value.value ? 1 : 0;",
        "  return 0;",
        "}",
        "function $gdJsonRawInt(raw: GdElement | undefined): number {",
        "  if (typeof raw === \"number\") return Math.trunc(raw);",
        "  if (typeof raw === \"boolean\") return raw ? 1 : 0;",
        "  if (raw === null || raw === undefined) return 0;",
        "  if (typeof raw === \"string\") return $gdStringToInt(raw);",
        "  const $value = raw as never as Variant;",
        "  if ($value.kind === \"int\" || $value.kind === \"float\") return Math.trunc($value.value);",
        "  if ($value.kind === \"string\") return $gdStringToInt($value.value);",
        "  if ($value.kind === \"bool\") return $value.value ? 1 : 0;",
        "  return 0;",
        "}",
        "function $gdJsonRawString(raw: GdElement | undefined): string {",
        "  if (typeof raw === \"string\") return raw;",
        "  if (typeof raw === \"number\") return Number.isInteger(raw) ? String(raw) : gdFormatFloat(raw);",
        "  if (typeof raw === \"boolean\") return raw ? \"true\" : \"false\";",
        "  if (raw === null || raw === undefined) return \"\";",
        "  const $value = raw as never as Variant;",
        "  if ($value.kind === \"string\") return $value.value;",
        "  if ($value.kind === \"int\") return String($value.value);",
        "  if ($value.kind === \"float\") return gdFormatFloat($value.value);",
        "  if ($value.kind === \"bool\") return $value.value ? \"true\" : \"false\";",
        "  return \"\";",
        "}",
        "function $gdJsonTypedRaw(value: Variant, kind: string): GdElement {",
        "  if (kind === \"Variant\") return value;",
        "  if (kind === \"int\" || kind === \"float\") {",
        "    if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "    if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "    return 0;",
        "  }",
        "  if (kind === \"bool\") {",
        "    if (value.kind === \"bool\") return value.value;",
        "    if (value.kind === \"int\" || value.kind === \"float\") return value.value !== 0;",
        "    return false;",
        "  }",
        "  if (kind === \"String\") {",
        "    if (value.kind === \"string\") return value.value;",
        "    return \"\";",
        "  }",
        "  if (kind === \"null\") return null;",
        "  return value;",
        "}",
        "function $gdJsonNativeDictKey(key: Variant, spec: string): GdElement {",
        "  if (spec.startsWith(\"math:\")) return $gdJsonEncodeMathKey(spec.slice(5), key);",
        "  if (spec === \"int\") {",
        "    if (key.kind === \"int\" || key.kind === \"float\") return Math.trunc(key.value);",
        "    if (key.kind === \"bool\") return key.value ? 1 : 0;",
        "    return 0;",
        "  }",
        "  if (spec === \"float\") {",
        "    if (key.kind === \"int\" || key.kind === \"float\") return key.value;",
        "    if (key.kind === \"bool\") return key.value ? 1 : 0;",
        "    return 0;",
        "  }",
        "  if (spec === \"String\" || spec === \"StringName\" || spec === \"NodePath\") {",
        "    if (key.kind === \"string\") return key.value;",
        "    return \"\";",
        "  }",
        "  if (spec === \"bool\") {",
        "    if (key.kind === \"bool\") return key.value;",
        "    if (key.kind === \"int\" || key.kind === \"float\") return key.value !== 0;",
        "    return false;",
        "  }",
        "  if (spec === \"null\") return null;",
        "  return $untypedDictKey(key as never as object) as never as GdElement;",
        "}",
        "function $gdJsonNativeDictValue(value: Variant, spec: string, kind: string | undefined): GdElement {",
        "  if (spec === \"\" || kind === undefined || kind === \"Variant\") return value;",
        "  if (kind === \"int\" || kind === \"float\") {",
        "    if (value.kind === \"int\" || value.kind === \"float\") return value.value;",
        "    if (value.kind === \"bool\") return value.value ? 1 : 0;",
        "    return 0;",
        "  }",
        "  if (kind === \"bool\") {",
        "    if (value.kind === \"bool\") return value.value;",
        "    if (value.kind === \"int\" || value.kind === \"float\") return value.value !== 0;",
        "    return false;",
        "  }",
        "  if (kind === \"String\") {",
        "    if (value.kind === \"string\") return value.value;",
        "    return \"\";",
        "  }",
        "  if (kind === \"null\") return null;",
        "  return value;",
        "}",
        "function $gdJsonToNative(value: Variant, allowObjects: boolean = false): Variant {",
        "  if (value.kind === \"null\" || value.kind === \"bool\") return value;",
        "  if (value.kind === \"string\") {",
        "    const $stringMeta = value as never as { $stringKind?: string };",
        "    if ($stringMeta.$stringKind !== undefined) return variantNull();",
        "    const $text = value.value;",
        "    if ($text.startsWith(\"i:\")) return variantInt($gdStringToInt($text.slice(2)));",
        "    if ($text.startsWith(\"f:\")) {",
        "      const $number = $text.slice(2);",
        "      if ($number === \"inf\") return variantFloat(Infinity);",
        "      if ($number === \"-inf\") return variantFloat(-Infinity);",
        "      if ($number === \"nan\") return variantFloat(Number.NaN);",
        "      return variantFloat($gdStringToFloat($number));",
        "    }",
        "    if ($text.startsWith(\"s:\")) return variantString($text.slice(2));",
        "    if ($text.startsWith(\"sn:\")) return ({ kind: \"string\", value: $text.slice(3), $stringKind: \"stringName\" } as never as Variant);",
        "    if ($text.startsWith(\"np:\")) return ({ kind: \"string\", value: $text.slice(3), $stringKind: \"nodePath\" } as never as Variant);",
        "    return variantNull();",
        "  }",
        "  if (value.kind === \"array\") {",
        "    const $items: Variant[] = [];",
        "    for (const $item of value.value.values()) {",
        "      $items.push($gdJsonToNative($gdJsonBox($item, \"\"), allowObjects));",
        "    }",
        "    return ({ kind: \"array\", value: new GdArray($items) } as never as Variant);",
        "  }",
        "  if (value.kind === \"dict\") {",
        "    const $dict = value.value;",
        "    const $typeName = $gdJsonGetString($dict, \"type\");",
        "    if ($typeName === null) return variantNull();",
        "    if ($typeName === \"RID\") return ({ kind: \"json\", printValue: \"RID(0)\", jsonValue: \"null\", rawValue: null, $variantType: \"rid\", $typeCode: 23, $rid: 0 } as never as Variant);",
        "    if ($typeName === \"Callable\") return ({ kind: \"json\", printValue: \"null::null\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25 } as never as Variant);",
        "    if ($typeName === \"Signal\") return ({ kind: \"json\", printValue: \"null::[signal]\", jsonValue: \"null\", rawValue: null, $variantType: \"signal\", $typeCode: 26 } as never as Variant);",
        "    if ($typeName === \"Array\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null) return variantNull();",
        "      let $spec = \"\";",
        "      const $elemRaw = $gdJsonRawValue($dict, \"elem_type\");",
        "      if ($elemRaw !== undefined) {",
        "        const $name = $gdJsonAsString($elemRaw);",
        "        if ($name === null) return variantNull();",
        "        const $mapped = $gdJsonDecodeContainerType($name, allowObjects);",
        "        if ($mapped === null) return variantNull();",
        "        $spec = $mapped.spec;",
        "      }",
        "      const $kind = $spec === \"\" ? \"\" : $gdJsonTypingKind($spec);",
        "      const $elementKind = $kind === \"\" ? undefined : $kind;",
        "      const $stored: GdElement[] = [];",
        "      for (let $i = 0; $i < $args.size(); $i += 1) {",
        "        const $native = $gdJsonToNative($gdJsonBox($args.get($i), \"\"), allowObjects);",
        "        if ($elementKind === undefined) $stored.push($native);",
        "        else $stored.push($gdJsonTypedRaw($native, $elementKind));",
        "      }",
        "      const $result = $elementKind === undefined ? new GdArray($stored) : new GdArray($stored, $elementKind);",
        "      if ($spec !== \"\") ($result as never as { $elementTyping?: string }).$elementTyping = $spec;",
        "      return ({ kind: \"array\", value: $result } as never as Variant);",
        "    }",
        "    if ($typeName === \"Dictionary\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || ($args.size() % 2) !== 0) return variantNull();",
        "      let $keySpec = \"\";",
        "      let $valueSpec = \"\";",
        "      const $keyRaw = $gdJsonRawValue($dict, \"key_type\");",
        "      if ($keyRaw !== undefined) {",
        "        const $name = $gdJsonAsString($keyRaw);",
        "        if ($name === null) return variantNull();",
        "        const $mapped = $gdJsonDecodeContainerType($name, allowObjects);",
        "        if ($mapped === null) return variantNull();",
        "        $keySpec = $mapped.spec;",
        "      }",
        "      const $valueRaw = $gdJsonRawValue($dict, \"value_type\");",
        "      if ($valueRaw !== undefined) {",
        "        const $name = $gdJsonAsString($valueRaw);",
        "        if ($name === null) return variantNull();",
        "        const $mapped = $gdJsonDecodeContainerType($name, allowObjects);",
        "        if ($mapped === null) return variantNull();",
        "        $valueSpec = $mapped.spec;",
        "      }",
        "      const $valueKind = $valueSpec === \"\" ? undefined : $gdJsonTypingKind($valueSpec);",
        "      const $entries: (readonly [number | string, GdElement])[] = [];",
        "      for (let $i = 0; $i < $args.size(); $i += 2) {",
        "        const $keyNative = $gdJsonToNative($gdJsonBox($args.get($i), \"\"), allowObjects);",
        "        const $valNative = $gdJsonToNative($gdJsonBox($args.get($i + 1), \"\"), allowObjects);",
        "        const $key = $gdJsonNativeDictKey($keyNative, $keySpec);",
        "        const $val = $gdJsonNativeDictValue($valNative, $valueSpec, $valueKind);",
        "        $entries.push([$key as never as number | string, $val] as const);",
        "      }",
        "      const $result = new GdDict($entries, $valueKind);",
        "      const $meta = $result as never as { $keyTyping?: string; $valueTyping?: string };",
        "      if ($keySpec !== \"\") $meta.$keyTyping = $keySpec;",
        "      if ($valueSpec !== \"\") $meta.$valueTyping = $valueSpec;",
        "      return ({ kind: \"dict\", value: $result } as never as Variant);",
        "    }",
        "    if ($typeName === \"Vector2\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 2) return variantNull();",
        "      return $gdJsonMathVariant(\"vector2\", new GdVector2($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1))));",
        "    }",
        "    if ($typeName === \"Vector2i\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 2) return variantNull();",
        "      return $gdJsonMathVariant(\"vector2i\", new GdVector2i($gdJsonRawInt($args.get(0)), $gdJsonRawInt($args.get(1))));",
        "    }",
        "    if ($typeName === \"Rect2\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 4) return variantNull();",
        "      return $gdJsonMathVariant(\"rect2\", new GdRect2($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2)), $gdJsonRawFloat($args.get(3))));",
        "    }",
        "    if ($typeName === \"Rect2i\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 4) return variantNull();",
        "      return $gdJsonMathVariant(\"rect2i\", new GdRect2i($gdJsonRawInt($args.get(0)), $gdJsonRawInt($args.get(1)), $gdJsonRawInt($args.get(2)), $gdJsonRawInt($args.get(3))));",
        "    }",
        "    if ($typeName === \"Vector3\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 3) return variantNull();",
        "      return $gdJsonMathVariant(\"vector3\", new GdVector3($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2))));",
        "    }",
        "    if ($typeName === \"Vector3i\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 3) return variantNull();",
        "      return $gdJsonMathVariant(\"vector3i\", new GdVector3i($gdJsonRawInt($args.get(0)), $gdJsonRawInt($args.get(1)), $gdJsonRawInt($args.get(2))));",
        "    }",
        "    if ($typeName === \"Transform2D\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 6) return variantNull();",
        "      return $gdJsonMathVariant(\"transform2d\", new $GdTransform2D(new GdVector2($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1))), new GdVector2($gdJsonRawFloat($args.get(2)), $gdJsonRawFloat($args.get(3))), new GdVector2($gdJsonRawFloat($args.get(4)), $gdJsonRawFloat($args.get(5)))));",
        "    }",
        "    if ($typeName === \"Vector4\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 4) return variantNull();",
        "      return $gdJsonMathVariant(\"vector4\", new GdVector4($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2)), $gdJsonRawFloat($args.get(3))));",
        "    }",
        "    if ($typeName === \"Vector4i\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 4) return variantNull();",
        "      return $gdJsonMathVariant(\"vector4i\", new GdVector4i($gdJsonRawInt($args.get(0)), $gdJsonRawInt($args.get(1)), $gdJsonRawInt($args.get(2)), $gdJsonRawInt($args.get(3))));",
        "    }",
        "    if ($typeName === \"Plane\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 4) return variantNull();",
        "      return $gdJsonMathVariant(\"plane\", new GdPlane($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2)), $gdJsonRawFloat($args.get(3))));",
        "    }",
        "    if ($typeName === \"Quaternion\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 4) return variantNull();",
        "      return $gdJsonMathVariant(\"quaternion\", new GdQuaternion($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2)), $gdJsonRawFloat($args.get(3))));",
        "    }",
        "    if ($typeName === \"AABB\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 6) return variantNull();",
        "      return $gdJsonMathVariant(\"aabb\", new $GdAABB(new GdVector3($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2))), new GdVector3($gdJsonRawFloat($args.get(3)), $gdJsonRawFloat($args.get(4)), $gdJsonRawFloat($args.get(5)))));",
        "    }",
        "    if ($typeName === \"Basis\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 9) return variantNull();",
        "      return $gdJsonMathVariant(\"basis\", new $GdBasis(new GdVector3($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2))), new GdVector3($gdJsonRawFloat($args.get(3)), $gdJsonRawFloat($args.get(4)), $gdJsonRawFloat($args.get(5))), new GdVector3($gdJsonRawFloat($args.get(6)), $gdJsonRawFloat($args.get(7)), $gdJsonRawFloat($args.get(8)))));",
        "    }",
        "    if ($typeName === \"Transform3D\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 12) return variantNull();",
        "      return $gdJsonMathVariant(\"transform3d\", new $GdTransform3D(new $GdBasis(new GdVector3($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2))), new GdVector3($gdJsonRawFloat($args.get(3)), $gdJsonRawFloat($args.get(4)), $gdJsonRawFloat($args.get(5))), new GdVector3($gdJsonRawFloat($args.get(6)), $gdJsonRawFloat($args.get(7)), $gdJsonRawFloat($args.get(8)))), new GdVector3($gdJsonRawFloat($args.get(9)), $gdJsonRawFloat($args.get(10)), $gdJsonRawFloat($args.get(11)))));",
        "    }",
        "    if ($typeName === \"Projection\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 16) return variantNull();",
        "      return $gdJsonMathVariant(\"projection\", new $GdProjection(new GdVector4($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2)), $gdJsonRawFloat($args.get(3))), new GdVector4($gdJsonRawFloat($args.get(4)), $gdJsonRawFloat($args.get(5)), $gdJsonRawFloat($args.get(6)), $gdJsonRawFloat($args.get(7))), new GdVector4($gdJsonRawFloat($args.get(8)), $gdJsonRawFloat($args.get(9)), $gdJsonRawFloat($args.get(10)), $gdJsonRawFloat($args.get(11))), new GdVector4($gdJsonRawFloat($args.get(12)), $gdJsonRawFloat($args.get(13)), $gdJsonRawFloat($args.get(14)), $gdJsonRawFloat($args.get(15)))));",
        "    }",
        "    if ($typeName === \"Color\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || $args.size() !== 4) return variantNull();",
        "      return $gdJsonMathVariant(\"color\", new GdColor($gdJsonRawFloat($args.get(0)), $gdJsonRawFloat($args.get(1)), $gdJsonRawFloat($args.get(2)), $gdJsonRawFloat($args.get(3))));",
        "    }",
        "    if ($typeName === \"PackedByteArray\" || $typeName === \"PackedInt32Array\" || $typeName === \"PackedInt64Array\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null) return variantNull();",
        "      const $items: number[] = [];",
        "      for (const $raw of $args.values()) $items.push($gdJsonRawInt($raw));",
        "      if ($typeName === \"PackedByteArray\") return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray($items) } as never as Variant);",
        "      if ($typeName === \"PackedInt32Array\") return ({ kind: \"packed\", packedKind: \"int32\", value: new GdPackedInt32Array($items) } as never as Variant);",
        "      return ({ kind: \"packed\", packedKind: \"int64\", value: new GdPackedInt64Array($items) } as never as Variant);",
        "    }",
        "    if ($typeName === \"PackedFloat32Array\" || $typeName === \"PackedFloat64Array\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null) return variantNull();",
        "      const $items: number[] = [];",
        "      for (const $raw of $args.values()) $items.push($gdJsonRawFloat($raw));",
        "      if ($typeName === \"PackedFloat32Array\") return ({ kind: \"packed\", packedKind: \"float32\", value: new GdPackedFloat32Array($items) } as never as Variant);",
        "      return ({ kind: \"packed\", packedKind: \"float64\", value: new GdPackedFloat64Array($items) } as never as Variant);",
        "    }",
        "    if ($typeName === \"PackedStringArray\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null) return variantNull();",
        "      const $items: string[] = [];",
        "      for (const $raw of $args.values()) $items.push($gdJsonRawString($raw));",
        "      return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray($items) } as never as Variant);",
        "    }",
        "    if ($typeName === \"PackedVector2Array\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || ($args.size() % 2) !== 0) return variantNull();",
        "      const $items: GdVector2[] = [];",
        "      for (let $i = 0; $i < $args.size(); $i += 2) $items.push(new GdVector2($gdJsonRawFloat($args.get($i)), $gdJsonRawFloat($args.get($i + 1))));",
        "      return ({ kind: \"packed\", packedKind: \"vector2\", value: new GdPackedVector2Array($items) } as never as Variant);",
        "    }",
        "    if ($typeName === \"PackedVector3Array\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || ($args.size() % 3) !== 0) return variantNull();",
        "      const $items: GdVector3[] = [];",
        "      for (let $i = 0; $i < $args.size(); $i += 3) $items.push(new GdVector3($gdJsonRawFloat($args.get($i)), $gdJsonRawFloat($args.get($i + 1)), $gdJsonRawFloat($args.get($i + 2))));",
        "      return ({ kind: \"packed\", packedKind: \"vector3\", value: new GdPackedVector3Array($items) } as never as Variant);",
        "    }",
        "    if ($typeName === \"PackedVector4Array\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || ($args.size() % 4) !== 0) return variantNull();",
        "      const $items: GdVector4[] = [];",
        "      for (let $i = 0; $i < $args.size(); $i += 4) $items.push(new GdVector4($gdJsonRawFloat($args.get($i)), $gdJsonRawFloat($args.get($i + 1)), $gdJsonRawFloat($args.get($i + 2)), $gdJsonRawFloat($args.get($i + 3))));",
        "      return ({ kind: \"packed\", packedKind: \"vector4\", value: new GdPackedVector4Array($items) } as never as Variant);",
        "    }",
        "    if ($typeName === \"PackedColorArray\") {",
        "      const $args = $gdJsonGetArgs($dict);",
        "      if ($args === null || ($args.size() % 4) !== 0) return variantNull();",
        "      const $items: GdColor[] = [];",
        "      for (let $i = 0; $i < $args.size(); $i += 4) $items.push(new GdColor($gdJsonRawFloat($args.get($i)), $gdJsonRawFloat($args.get($i + 1)), $gdJsonRawFloat($args.get($i + 2)), $gdJsonRawFloat($args.get($i + 3))));",
        "      return ({ kind: \"packed\", packedKind: \"color\", value: new GdPackedColorArray($items) } as never as Variant);",
        "    }",
        "    return variantNull();",
        "  }",
        "  if (value.kind === \"json\") {",
        "    const $meta = value as never as { $variantType?: string };",
        "    if ($meta.$variantType === undefined) return $gdJsonToNative($gdJsonBox(value.rawValue, \"\"), allowObjects);",
        "  }",
        "  return variantNull();",
        "}",
        "",
      ]
    : [];
  const jsonStringifyHelper = sets.jsonStringifyHelper
    ? [
        "function $gdJsonPrepare(value: GdElement | GdArray | GdDict): GdElement | GdArray | GdDict {",
        "  if (value === null || typeof value !== \"object\") return value;",
        "  if (value instanceof GdArray) {",
        "    const $items = value.values().map((item) => $gdJsonPrepare(item));",
        "    return new GdArray($items);",
        "  }",
        "  if (value instanceof GdDict) {",
        "    const $entries = value.keys().map((key) => [key, $gdJsonPrepare(value.get(key))] as const);",
        "    return new GdDict($entries);",
        "  }",
        "  const $variant = value as never as Variant;",
        "  if ($variant.kind === \"null\") return null;",
        "  if ($variant.kind === \"bool\" || $variant.kind === \"string\") return $variant.value;",
        "  if ($variant.kind === \"int\") return ({ kind: \"json\", printValue: String($variant.value), jsonValue: String($variant.value), rawValue: null } as never as Variant);",
        "  if ($variant.kind === \"float\") return ({ kind: \"json\", printValue: gdFormatFloat($variant.value), jsonValue: gdFormatFloat($variant.value), rawValue: null } as never as Variant);",
        "  if ($variant.kind === \"array\") return $gdJsonPrepare($variant.value);",
        "  if ($variant.kind === \"dict\") return $gdJsonPrepare($variant.value);",
        "  if ($variant.kind === \"json\") {",
        "    const $meta = $variant as never as { $variantType?: string };",
        "    if ($meta.$variantType === undefined && $variant.rawValue !== null && $variant.rawValue !== undefined) return $gdJsonPrepare($variant.rawValue);",
        "  }",
        "  return value;",
        "}",
        "function $gdJsonStringifyCompat(value: GdElement | GdArray | GdDict, indent: string, sortKeys: boolean, fullPrecision: boolean): string {",
        "  return gdJsonStringify($gdJsonPrepare(value), indent, sortKeys, fullPrecision);",
        "}",
        "",
      ]
    : [];
  const dirAccessHelper = sets.dirAccessHelper
    ? [
        "function $gdDirSplitPath(path: string): { parent: string; name: string } {",
        "  let $value = path;",
        "  if ($value.length > 1 && $value.endsWith(\"/\")) {",
        "    const $scheme = $value.indexOf(\"://\");",
        "    const $min = $scheme >= 0 ? $scheme + 3 : 1;",
        "    while ($value.length > $min && $value.endsWith(\"/\")) $value = $value.slice(0, -1);",
        "  }",
        "  const $scheme = $value.indexOf(\"://\");",
        "  const $reservedEnd = $scheme >= 0 ? $scheme + 3 : 0;",
        "  const $slash = $value.lastIndexOf(\"/\");",
        "  if ($slash < 0) return { parent: \"\", name: $value };",
        "  if ($reservedEnd > 0 && $slash < $reservedEnd) return { parent: $value.slice(0, $reservedEnd), name: $value.slice($reservedEnd) };",
        "  if ($slash === 0) return { parent: \"/\", name: $value.slice(1) };",
        "  return { parent: $value.slice(0, $slash), name: $value.slice($slash + 1) };",
        "}",
        "function $gdDirMakeDirAbsolute(host: Host, path: string): number {",
        "  const $parts = $gdDirSplitPath(path);",
        "  if ($parts.name === \"\") return 20;",
        "  const $handle = host.fs.openDir($parts.parent === \"\" ? \"res://\" : $parts.parent);",
        "  if ($handle === null) return 20;",
        "  return host.fs.makeDir($handle, $parts.name);",
        "}",
        "function $gdDirMakeDirRecursiveAbsolute(host: Host, path: string): number {",
        "  const $handle = host.fs.openDir(\"res://\");",
        "  if ($handle === null) return 20;",
        "  return host.fs.makeDirRecursive($handle, path);",
        "}",
        "function $gdDirRemoveAbsolute(host: Host, path: string): number {",
        "  const $parts = $gdDirSplitPath(path);",
        "  if ($parts.name === \"\") return 1;",
        "  const $handle = host.fs.openDir($parts.parent === \"\" ? \"res://\" : $parts.parent);",
        "  if ($handle === null) return 1;",
        "  return host.fs.removeEntry($handle, $parts.name);",
        "}",
        "function $gdDirRenameAbsolute(host: Host, from: string, to: string): number {",
        "  const $handle = host.fs.openDir(\"res://\");",
        "  if ($handle === null) return 1;",
        "  return host.fs.renameEntry($handle, from, to);",
        "}",
        "function $gdDirCopy(host: Host, from: string, to: string): number {",
        "  const $source = host.fs.open(from, \"read\");",
        "  if ($source === null) return 7;",
        "  const $text = host.fs.readAll($source);",
        "  host.fs.close($source);",
        "  const $parts = $gdDirSplitPath(to);",
        "  const $parent = host.fs.openDir($parts.parent === \"\" ? \"res://\" : $parts.parent);",
        "  if ($parent === null) return 7;",
        "  const $target = host.fs.open(to, \"write\");",
        "  if ($target === null) return 7;",
        "  host.fs.storeString($target, $text);",
        "  host.fs.close($target);",
        "  return 0;",
        "}",
        "",
      ]
    : [];
  const dirIterationHelper = sets.dirIterationHelper
    ? [
        "let $gdDirStateHost: Host | null = null;",
        "let $gdDirStates = new Map<number, { includeHidden: boolean; includeNavigational: boolean; entries: { name: string; isDir: boolean }[]; index: number; active: boolean; lastIsDir: boolean }>();",
        "function $gdDirHost(host: Host): void {",
        "  if ($gdDirStateHost !== host) {",
        "    $gdDirStateHost = host;",
        "    $gdDirStates = new Map<number, { includeHidden: boolean; includeNavigational: boolean; entries: { name: string; isDir: boolean }[]; index: number; active: boolean; lastIsDir: boolean }>();",
        "  }",
        "}",
        "function $gdDirState(host: Host, handle: number): { includeHidden: boolean; includeNavigational: boolean; entries: { name: string; isDir: boolean }[]; index: number; active: boolean; lastIsDir: boolean } {",
        "  $gdDirHost(host);",
        "  let $state = $gdDirStates.get(handle);",
        "  if ($state === undefined) {",
        "    $state = { includeHidden: false, includeNavigational: false, entries: [], index: 0, active: false, lastIsDir: false };",
        "    $gdDirStates.set(handle, $state);",
        "  }",
        "  return $state;",
        "}",
        "function $gdDirBuildEntries(host: Host, handle: number): { name: string; isDir: boolean }[] {",
        "  const $entries: { name: string; isDir: boolean }[] = [];",
        "  const $state = $gdDirState(host, handle);",
        "  const $effective = $gdDirResolve(host, handle);",
        "  if ($state.includeNavigational) {",
        "    $entries.push({ name: \".\", isDir: true });",
        "    $entries.push({ name: \"..\", isDir: true });",
        "  }",
        "  if ($effective === null) return $entries;",
        "  for (const $name of host.fs.listFiles($effective)) $entries.push({ name: $name, isDir: false });",
        "  for (const $name of host.fs.listDirs($effective)) $entries.push({ name: $name, isDir: true });",
        "  $entries.sort((left, right) => {",
        "    const $left = left.name.toLowerCase();",
        "    const $right = right.name.toLowerCase();",
        "    if ($left < $right) return -1;",
        "    if ($left > $right) return 1;",
        "    return left.name < right.name ? -1 : left.name > right.name ? 1 : 0;",
        "  });",
        "  return $entries;",
        "}",
        "function $gdDirListBegin(host: Host, handle: number | null): number {",
        "  if (handle === null) return 31;",
        "  const $state = $gdDirState(host, handle);",
        "  $state.entries = $gdDirBuildEntries(host, handle);",
        "  $state.index = 0;",
        "  $state.active = true;",
        "  return 0;",
        "}",
        "function $gdDirGetNext(host: Host, handle: number | null): string {",
        "  if (handle === null) return \"\";",
        "  $gdDirHost(host);",
        "  const $state = $gdDirStates.get(handle);",
        "  if ($state === undefined || !$state.active) return \"\";",
        "  if ($state.index >= $state.entries.length) return \"\";",
        "  const $entry = $state.entries[$state.index];",
        "  $state.index += 1;",
        "  if ($entry === undefined) return \"\";",
        "  $state.lastIsDir = $entry.isDir;",
        "  return $entry.name;",
        "}",
        "function $gdDirCurrentIsDir(host: Host, handle: number | null): boolean {",
        "  if (handle === null) return false;",
        "  $gdDirHost(host);",
        "  const $state = $gdDirStates.get(handle);",
        "  return $state === undefined ? false : $state.lastIsDir;",
        "}",
        "function $gdDirListEnd(host: Host, handle: number | null): void {",
        "  if (handle === null) return;",
        "  $gdDirHost(host);",
        "  const $state = $gdDirStates.get(handle);",
        "  if ($state === undefined) return;",
        "  $state.active = false;",
        "  $state.entries = [];",
        "  $state.index = 0;",
        "}",
        "function $gdDirGetIncludeHidden(host: Host, handle: number | null): boolean {",
        "  if (handle === null) return false;",
        "  return $gdDirState(host, handle).includeHidden;",
        "}",
        "function $gdDirSetIncludeHidden(host: Host, handle: number | null, enable: boolean): void {",
        "  if (handle === null) return;",
        "  $gdDirState(host, handle).includeHidden = enable;",
        "}",
        "function $gdDirGetIncludeNavigational(host: Host, handle: number | null): boolean {",
        "  if (handle === null) return false;",
        "  return $gdDirState(host, handle).includeNavigational;",
        "}",
        "function $gdDirSetIncludeNavigational(host: Host, handle: number | null, enable: boolean): void {",
        "  if (handle === null) return;",
        "  $gdDirState(host, handle).includeNavigational = enable;",
        "}",
        "function $gdDirFiles(host: Host, handle: number | null): readonly string[] {",
        "  if (handle === null) return [];",
        "  $gdDirHost(host);",
        "  const $effective = $gdDirResolve(host, handle);",
        "  if ($effective === null) return [];",
        "  return host.fs.listFiles($effective);",
        "}",
        "function $gdDirDirectories(host: Host, handle: number | null): readonly string[] {",
        "  if (handle === null) return [];",
        "  $gdDirHost(host);",
        "  const $effective = $gdDirResolve(host, handle);",
        "  if ($effective === null) return [];",
        "  const $state = $gdDirStates.get(handle);",
        "  const $dirs: string[] = [];",
        "  if ($state !== undefined && $state.includeNavigational) {",
        "    $dirs.push(\".\");",
        "    $dirs.push(\"..\");",
        "  }",
        "  for (const $name of host.fs.listDirs($effective)) $dirs.push($name);",
        "  return $dirs;",
        "}",
        "",
      ]
    : [];
  const dirHandleHelper = sets.dirHandleHelper
    ? [
        "let $gdDirAliasHost: Host | null = null;",
        "let $gdDirAliases = new Map<number, number>();",
        "function $gdDirHostAlias(host: Host): void {",
        "  if ($gdDirAliasHost !== host) {",
        "    $gdDirAliasHost = host;",
        "    $gdDirAliases = new Map<number, number>();",
        "  }",
        "}",
        "function $gdDirResolve(host: Host, handle: GdDirHandle | null): GdDirHandle | null {",
        "  if (handle === null) return null;",
        "  $gdDirHostAlias(host);",
        "  let $current: number = handle;",
        "  const $seen = new Set<number>();",
        "  for (;;) {",
        "    if ($seen.has($current)) break;",
        "    $seen.add($current);",
        "    const $next = $gdDirAliases.get($current);",
        "    if ($next === undefined) break;",
        "    $current = $next;",
        "  }",
        "  return $current;",
        "}",
        "",
      ]
    : [];
  const dirChangeHelper = sets.dirChangeHelper
    ? [
        "function $gdDirNormalizePath(path: string): string {",
        "  let $value = path.split(\"\\\\\").join(\"/\");",
        "  let $scheme = \"\";",
        "  const $schemeIndex = $value.indexOf(\"://\");",
        "  if ($schemeIndex >= 0) {",
        "    $scheme = $value.slice(0, $schemeIndex + 3);",
        "    $value = $value.slice($schemeIndex + 3);",
        "  }",
        "  const $absolute = $value.startsWith(\"/\");",
        "  const $segments = $value.split(\"/\");",
        "  const $stack: string[] = [];",
        "  for (const $segment of $segments) {",
        "    if ($segment === \"\" || $segment === \".\") continue;",
        "    if ($segment === \"..\") {",
        "      if ($stack.length > 0 && $stack[$stack.length - 1] !== \"..\") $stack.pop();",
        "      else if (!$absolute && $scheme === \"\") $stack.push(\"..\");",
        "      continue;",
        "    }",
        "    $stack.push($segment);",
        "  }",
        "  if ($scheme !== \"\") return $scheme + $stack.join(\"/\");",
        "  if ($absolute) return \"/\" + $stack.join(\"/\");",
        "  return $stack.length === 0 ? \".\" : $stack.join(\"/\");",
        "}",
        "function $gdDirChangeDir(host: Host, handle: GdDirHandle | null, toDir: string): number {",
        "  if (handle === null) return 31;",
        "  const $effective = $gdDirResolve(host, handle);",
        "  if ($effective === null) return 31;",
        "  const $current = host.fs.getCurrentDir($effective, true);",
        "  const $absolute = toDir.startsWith(\"res://\") || toDir.startsWith(\"/\") || toDir.includes(\"://\");",
        "  const $joined = $absolute ? toDir : ($current.endsWith(\"/\") ? $current + toDir : $current + \"/\" + toDir);",
        "  const $target = $gdDirNormalizePath($joined);",
        "  const $opened = host.fs.openDir($target);",
        "  if ($opened === null) return 31;",
        "  $gdDirAliases.set(handle, $opened);",
        "  return 0;",
        "}",
        "",
      ]
    : [];
  const fileAttrHelper = sets.fileAttrHelper
    ? [
        "let $gdFileAttrHost: Host | null = null;",
        "let $gdFileAttrHidden = new Map<string, boolean>();",
        "let $gdFileAttrReadOnly = new Map<string, boolean>();",
        "function $gdFileAttrState(host: Host): { hidden: Map<string, boolean>; readOnly: Map<string, boolean> } {",
        "  if ($gdFileAttrHost !== host) {",
        "    $gdFileAttrHost = host;",
        "    $gdFileAttrHidden = new Map<string, boolean>();",
        "    $gdFileAttrReadOnly = new Map<string, boolean>();",
        "  }",
        "  return { hidden: $gdFileAttrHidden, readOnly: $gdFileAttrReadOnly };",
        "}",
        "",
      ]
    : [];
  const fileBinaryHelper = sets.fileBinaryHelper
    ? [
        "let $gdFileStateHost: Host | null = null;",
        "let $gdFileBigEndian = new Map<number, boolean>();",
        "let $gdFileHandleData = new Map<number, { path: string; bytes: number[] }>();",
        "let $gdFileBytesByPath = new Map<string, number[]>();",
        "function $gdFileResetHost(host: Host): void {",
        "  if ($gdFileStateHost !== host) {",
        "    $gdFileStateHost = host;",
        "    $gdFileBigEndian = new Map<number, boolean>();",
        "    $gdFileHandleData = new Map<number, { path: string; bytes: number[] }>();",
        "    $gdFileBytesByPath = new Map<string, number[]>();",
        "  }",
        "}",
        "function $gdFileIsBigEndian(host: Host, handle: GdFileHandle | null): boolean {",
        "  if (handle === null) return false;",
        "  $gdFileResetHost(host);",
        "  return $gdFileBigEndian.get(handle) === true;",
        "}",
        "function $gdFileSetBigEndian(host: Host, handle: GdFileHandle | null, big: boolean): void {",
        "  if (handle === null) return;",
        "  $gdFileResetHost(host);",
        "  $gdFileBigEndian.set(handle, big);",
        "}",
        "function $gdFileProbeBytes(host: Host, path: string): number[] {",
        "  const $probe = host.fs.open(path, \"read\");",
        "  if ($probe === null) return [];",
        "  const $text = host.fs.readAll($probe);",
        "  host.fs.close($probe);",
        "  return gdStringToUtf8Buffer($text).slice();",
        "}",
        "function $gdFileEnsure(host: Host, handle: GdFileHandle | null): { path: string; bytes: number[] } | null {",
        "  if (handle === null) return null;",
        "  $gdFileResetHost(host);",
        "  const $existing = $gdFileHandleData.get(handle);",
        "  if ($existing !== undefined) return $existing;",
        "  const $path = host.fs.getPath(handle);",
        "  const $stored = $gdFileBytesByPath.get($path);",
        "  const $bytes = $stored !== undefined ? $stored.slice() : $gdFileProbeBytes(host, $path);",
        "  const $state = { path: $path, bytes: $bytes };",
        "  $gdFileBytesByPath.set($path, $bytes);",
        "  $gdFileHandleData.set(handle, $state);",
        "  return $state;",
        "}",
        "function $gdFileReadBytes(host: Host, handle: GdFileHandle | null, count: number): { bytes: number[]; short: boolean } {",
        "  if (handle === null || count <= 0) return { bytes: [], short: false };",
        "  const $state = $gdFileEnsure(host, handle);",
        "  if ($state === null) return { bytes: [], short: false };",
        "  void host.fs.readAll(handle);",
        "  const $position = host.fs.getPosition(handle);",
        "  const $requested = Math.trunc(count);",
        "  const $available = Math.max(0, Math.min($requested, $state.bytes.length - $position));",
        "  const $bytes: number[] = [];",
        "  for (let $i = 0; $i < $available; $i += 1) $bytes.push($state.bytes[$position + $i] ?? 0);",
        "  const $short = $available < $requested;",
        "  host.fs.seek(handle, $position + $available);",
        "  if ($short) host.fs.readLine(handle);",
        "  return { bytes: $bytes, short: $short };",
        "}",
        "function $gdFileWriteBytes(host: Host, handle: GdFileHandle | null, bytes: readonly number[]): boolean {",
        "  if (handle === null) return false;",
        "  const $state = $gdFileEnsure(host, handle);",
        "  if ($state === null) return false;",
        "  const $position = Math.max(0, host.fs.getPosition(handle));",
        "  const $newLength = Math.max($state.bytes.length, $position + bytes.length);",
        "  while ($state.bytes.length < $newLength) $state.bytes.push(0);",
        "  for (let $i = 0; $i < bytes.length; $i += 1) $state.bytes[$position + $i] = Math.trunc(bytes[$i] ?? 0) & 0xff;",
        "  $gdFileBytesByPath.set($state.path, $state.bytes);",
        "  host.fs.seek(handle, 0);",
        "  host.fs.storeString(handle, \" \".repeat($newLength));",
        "  host.fs.seek(handle, $position + bytes.length);",
        "  return true;",
        "}",
        "function $gdFileReadInt(host: Host, handle: GdFileHandle | null, size: number, big: boolean): number {",
        "  const $raw = $gdFileReadBytes(host, handle, size);",
        "  const $bytes = $raw.bytes;",
        "  while ($bytes.length < size) $bytes.push(0);",
        "  let $value = 0;",
        "  if (big) {",
        "    for (let $i = 0; $i < size; $i += 1) $value = $value * 256 + ($bytes[$i] ?? 0);",
        "  } else {",
        "    let $multiplier = 1;",
        "    for (let $i = 0; $i < size; $i += 1) {",
        "      $value += ($bytes[$i] ?? 0) * $multiplier;",
        "      $multiplier *= 256;",
        "    }",
        "  }",
        "  return $value;",
        "}",
        "function $gdFileRead64(host: Host, handle: GdFileHandle | null, big: boolean): number {",
        "  const $raw = $gdFileReadBytes(host, handle, 8);",
        "  const $bytes = $raw.bytes;",
        "  while ($bytes.length < 8) $bytes.push(0);",
        "  let $value = 0n;",
        "  if (big) {",
        "    for (let $i = 0; $i < 8; $i += 1) $value = ($value << 8n) | BigInt($bytes[$i] ?? 0);",
        "  } else {",
        "    for (let $i = 7; $i >= 0; $i -= 1) $value = ($value << 8n) | BigInt($bytes[$i] ?? 0);",
        "  }",
        "  return Number(BigInt.asIntN(64, $value));",
        "}",
        "function $gdFileReadFloat(host: Host, handle: GdFileHandle | null, size: number, big: boolean, kind: string): number {",
        "  const $raw = $gdFileReadBytes(host, handle, size);",
        "  const $bytes = $raw.bytes;",
        "  while ($bytes.length < size) $bytes.push(0);",
        "  if (big) $bytes.reverse();",
        "  const $packed = new GdPackedByteArray($bytes);",
        "  if (kind === \"half\") return $packed.decodeHalf(0);",
        "  if (kind === \"float\") return $packed.decodeFloat(0);",
        "  return $packed.decodeDouble(0);",
        "}",
        "function $gdFileWriteInt(host: Host, handle: GdFileHandle | null, value: number, size: number, big: boolean): boolean {",
        "  let $remaining = BigInt.asUintN(size * 8, BigInt(Math.trunc(value)));",
        "  const $bytes: number[] = [];",
        "  for (let $i = 0; $i < size; $i += 1) {",
        "    const $byte = Number($remaining & 0xffn);",
        "    if (big) $bytes.unshift($byte);",
        "    else $bytes.push($byte);",
        "    $remaining >>= 8n;",
        "  }",
        "  return $gdFileWriteBytes(host, handle, $bytes);",
        "}",
        "function $gdFileWriteFloat(host: Host, handle: GdFileHandle | null, value: number, size: number, big: boolean, kind: string): boolean {",
        "  const $zeros: number[] = [];",
        "  for (let $i = 0; $i < size; $i += 1) $zeros.push(0);",
        "  const $packed = new GdPackedByteArray($zeros);",
        "  if (kind === \"half\") $packed.encodeHalf(0, value);",
        "  else if (kind === \"float\") $packed.encodeFloat(0, value);",
        "  else $packed.encodeDouble(0, value);",
        "  const $bytes: number[] = [];",
        "  for (const $byte of $packed.values()) $bytes.push(Number($byte));",
        "  if (big) $bytes.reverse();",
        "  return $gdFileWriteBytes(host, handle, $bytes);",
        "}",
        "function $gdFileReadBuffer(host: Host, handle: GdFileHandle | null, length: number): GdPackedByteArray {",
        "  if (length <= 0) return new GdPackedByteArray([]);",
        "  const $raw = $gdFileReadBytes(host, handle, length);",
        "  return new GdPackedByteArray($raw.bytes);",
        "}",
        ...(sets.fileStaticBytesHelper
          ? [
              "function $gdFileStaticBytes(host: Host, path: string): GdPackedByteArray {",
              "  $gdFileResetHost(host);",
              "  const $stored = $gdFileBytesByPath.get(path);",
              "  if ($stored !== undefined) return new GdPackedByteArray($stored);",
              "  const $handle = host.fs.open(path, \"read\");",
              "  if ($handle === null) return new GdPackedByteArray();",
              "  const $text = host.fs.readAll($handle);",
              "  host.fs.close($handle);",
              "  return new GdPackedByteArray(gdStringToUtf8Buffer($text));",
              "}",
              "",
            ]
          : []),
      ]
    : [];
  const fileStaticBytesHelper = sets.fileStaticBytesHelper && !sets.fileBinaryHelper
    ? [
        "function $gdFileStaticBytes(host: Host, path: string): GdPackedByteArray {",
        "  const $handle = host.fs.open(path, \"read\");",
        "  if ($handle === null) return new GdPackedByteArray();",
        "  const $text = host.fs.readAll($handle);",
        "  host.fs.close($handle);",
        "  return new GdPackedByteArray(gdStringToUtf8Buffer($text));",
        "}",
        "",
      ]
    : [];
  const fileVarHelper = sets.fileVarHelper
    ? [
        "function $gdFileStoreVar(host: Host, handle: GdFileHandle | null, value: Variant, fullObjects: boolean): boolean {",
        "  void fullObjects;",
        "  if (handle === null) return false;",
        "  const $payload = gdVarToBytes(value, \"Variant\");",
        "  const $big = $gdFileIsBigEndian(host, handle);",
        "  const $size = $payload.length;",
        "  const $bytes: number[] = [];",
        "  for (let $i = 3; $i >= 0; $i -= 1) {",
        "    const $byte = $big ? (($size >>> ($i * 8)) & 0xff) : (($size >>> ((3 - $i) * 8)) & 0xff);",
        "    $bytes.push($byte);",
        "  }",
        "  for (const $byte of $payload) $bytes.push($byte);",
        "  return $gdFileWriteBytes(host, handle, $bytes);",
        "}",
        "function $gdFileReadVar(host: Host, handle: GdFileHandle | null, allowObjects: boolean): Variant {",
        "  void allowObjects;",
        "  if (handle === null) return gdBytesToVar(new GdPackedByteArray([]));",
        "  const $big = $gdFileIsBigEndian(host, handle);",
        "  const $length = $gdFileReadInt(host, handle, 4, $big);",
        "  const $raw = $gdFileReadBytes(host, handle, $length);",
        "  return gdBytesToVar(new GdPackedByteArray($raw.bytes));",
        "}",
        "",
      ]
    : [];
  const filePascalHelper = sets.filePascalHelper
    ? [
        "function $gdFileStorePascalString(host: Host, handle: GdFileHandle | null, text: string): boolean {",
        "  if (handle === null) return false;",
        "  const $payload = gdStringToUtf8Buffer(text);",
        "  const $big = $gdFileIsBigEndian(host, handle);",
        "  const $size = $payload.length;",
        "  const $bytes: number[] = [];",
        "  for (let $i = 3; $i >= 0; $i -= 1) {",
        "    const $byte = $big ? (($size >>> ($i * 8)) & 0xff) : (($size >>> ((3 - $i) * 8)) & 0xff);",
        "    $bytes.push($byte);",
        "  }",
        "  for (const $byte of $payload) $bytes.push($byte);",
        "  return $gdFileWriteBytes(host, handle, $bytes);",
        "}",
        "function $gdFileReadPascalString(host: Host, handle: GdFileHandle | null): string {",
        "  if (handle === null) return \"\";",
        "  const $big = $gdFileIsBigEndian(host, handle);",
        "  const $length = $gdFileReadInt(host, handle, 4, $big);",
        "  const $raw = $gdFileReadBytes(host, handle, $length);",
        "  return new GdPackedByteArray($raw.bytes).getStringFromUtf8();",
        "}",
        "",
      ]
    : [];
  const osStateHelper = sets.osStateHelper
    ? [
        "let $gdOsStateHost: Host | null = null;",
        "let $gdOsLowProcessorUsageMode = true;",
        "let $gdOsLowProcessorSleepUsec = 6900;",
        "let $gdOsDeltaSmoothing = true;",
        "let $gdOsRestartOnExit = false;",
        "let $gdOsRestartArguments: string[] = [];",
        "function $gdOsResetState(host: Host): void {",
        "  if ($gdOsStateHost !== host) {",
        "    $gdOsStateHost = host;",
        "    $gdOsLowProcessorUsageMode = true;",
        "    $gdOsLowProcessorSleepUsec = 6900;",
        "    $gdOsDeltaSmoothing = true;",
        "    $gdOsRestartOnExit = false;",
        "    $gdOsRestartArguments = [];",
        "  }",
        "}",
        "function $gdOsIsLowProcessorUsageMode(host: Host): boolean {",
        "  $gdOsResetState(host);",
        "  return $gdOsLowProcessorUsageMode;",
        "}",
        "function $gdOsSetLowProcessorUsageMode(host: Host, enable: boolean): void {",
        "  $gdOsResetState(host);",
        "  $gdOsLowProcessorUsageMode = enable;",
        "}",
        "function $gdOsGetLowProcessorSleepUsec(host: Host): number {",
        "  $gdOsResetState(host);",
        "  return $gdOsLowProcessorSleepUsec;",
        "}",
        "function $gdOsSetLowProcessorSleepUsec(host: Host, usec: number): void {",
        "  $gdOsResetState(host);",
        "  $gdOsLowProcessorSleepUsec = Math.trunc(usec);",
        "}",
        "function $gdOsIsDeltaSmoothing(host: Host): boolean {",
        "  $gdOsResetState(host);",
        "  return $gdOsDeltaSmoothing;",
        "}",
        "function $gdOsSetDeltaSmoothing(host: Host, enable: boolean): void {",
        "  $gdOsResetState(host);",
        "  $gdOsDeltaSmoothing = enable;",
        "}",
        "function $gdOsIsRestartOnExit(host: Host): boolean {",
        "  $gdOsResetState(host);",
        "  return $gdOsRestartOnExit;",
        "}",
        "function $gdOsGetRestartArguments(host: Host): GdPackedStringArray {",
        "  $gdOsResetState(host);",
        "  return new GdPackedStringArray($gdOsRestartArguments.slice());",
        "}",
        "function $gdOsSetRestartOnExit(host: Host, restart: boolean, args: GdPackedStringArray): void {",
        "  $gdOsResetState(host);",
        "  $gdOsRestartOnExit = restart;",
        "  $gdOsRestartArguments = args.values().slice();",
        "}",
        "",
      ]
    : [];
  const engineStateHelper = sets.engineStateHelper
    ? [
        "let $gdEngineStateHost: Host | null = null;",
        "let $gdEngineState = { physicsTicks: 60, maxPhysicsSteps: 8, physicsJitterFix: 0.5, maxFps: 0, timeScale: 1.0, printingToStdout: true, printingErrorMessages: true, singletons: new Map<string, Variant>() };",
        "function $gdEngineStateGet(host: Host): { physicsTicks: number; maxPhysicsSteps: number; physicsJitterFix: number; maxFps: number; timeScale: number; printingToStdout: boolean; printingErrorMessages: boolean; singletons: Map<string, Variant> } {",
        "  if ($gdEngineStateHost !== host) {",
        "    $gdEngineStateHost = host;",
        "    $gdEngineState = { physicsTicks: 60, maxPhysicsSteps: 8, physicsJitterFix: 0.5, maxFps: 0, timeScale: 1.0, printingToStdout: true, printingErrorMessages: true, singletons: new Map<string, Variant>() };",
        "  }",
        "  return $gdEngineState;",
        "}",
        "",
      ]
    : [];
  const engineMetadataHelper = sets.engineMetadataHelper
    ? [
        `const $gdEngineMetaAuthorsJson = ${emitMetadataStringLiteral(ENGINE_METADATA_AUTHORS_JSON)};`,
        `const $gdEngineMetaCopyrightJson = ${emitMetadataStringLiteral(ENGINE_METADATA_COPYRIGHT_JSON)};`,
        `const $gdEngineMetaDonorsJson = ${emitMetadataStringLiteral(ENGINE_METADATA_DONORS_JSON)};`,
        `const $gdEngineMetaLicensesJson = ${emitMetadataStringLiteral(ENGINE_METADATA_LICENSES_JSON)};`,
        `const $gdEngineMetaLicenseTextJson = ${emitMetadataStringLiteral(ENGINE_METADATA_LICENSE_TEXT)};`,
        "function $gdEngineMetaStringArrayDict(raw: string): GdDict {",
        "  const $source = (gdJsonParse(raw) as never as { rawValue: GdDict }).rawValue;",
        "  const $entries: [string, Variant][] = [];",
        "  for (const $key of $source.keys()) {",
        "    const $value = $source.get($key) as never as GdArray;",
        "    $entries.push([String($key), ({ kind: \"array\", value: $value } as never as Variant)]);",
        "  }",
        "  return new GdDict($entries, \"Variant\");",
        "}",
        "function $gdEngineMetaBox(raw: object | number | string | boolean | null | undefined): Variant {",
        "  if (raw instanceof GdArray) {",
        "    const $items: Variant[] = [];",
        "    for (const $item of raw.values()) $items.push($gdEngineMetaBox($item as never));",
        "    return ({ kind: \"array\", value: new GdArray($items, \"Variant\") } as never as Variant);",
        "  }",
        "  if (raw instanceof GdDict) {",
        "    const $entries: [string, Variant][] = [];",
        "    for (const $key of raw.keys()) $entries.push([String($key), $gdEngineMetaBox(raw.get($key) as never)]);",
        "    return ({ kind: \"dict\", value: new GdDict($entries, \"Variant\") } as never as Variant);",
        "  }",
        "  if (typeof raw === \"string\") return variantString(raw);",
        "  if (typeof raw === \"number\") return Number.isInteger(raw) ? variantInt(raw) : variantFloat(raw);",
        "  if (typeof raw === \"boolean\") return variantBool(raw);",
        "  return variantNull();",
        "}",
        "function $gdEngineMetaGet(kind: string): GdDict | GdArray | string {",
        "  if (kind === \"authors\") return $gdEngineMetaStringArrayDict($gdEngineMetaAuthorsJson);",
        "  if (kind === \"donors\") return $gdEngineMetaStringArrayDict($gdEngineMetaDonorsJson);",
        "  if (kind === \"copyright\") {",
        "    const $source = (gdJsonParse($gdEngineMetaCopyrightJson) as never as { rawValue: GdArray }).rawValue;",
        "    const $items: Variant[] = [];",
        "    for (const $item of $source.values()) $items.push($gdEngineMetaBox($item as never));",
        "    return new GdArray($items, \"Variant\");",
        "  }",
        "  if (kind === \"licenses\") return (gdJsonParse($gdEngineMetaLicensesJson) as never as { rawValue: GdDict }).rawValue;",
        "  return $gdEngineMetaLicenseTextJson;",
        "}",
        "",
      ]
    : [];
  const osMemoryHelper = sets.osMemoryHelper
    ? [
        "function $gdOsMemoryRead(host: Host, key: string, fallback: number): number {",
        "  const $raw = host.os.getEnvironment(key);",
        "  if ($raw === \"\") return fallback;",
        "  const $parsed = Math.trunc(Number($raw));",
        "  return Number.isFinite($parsed) && $parsed > 0 ? $parsed : fallback;",
        "}",
        "function $gdOsMemoryInfo(host: Host): GdDict {",
        "  return new GdDict([",
        "    [\"physical\", variantInt($gdOsMemoryRead(host, \"GD2JS_MEMORY_PHYSICAL\", 4096))],",
        "    [\"free\", variantInt($gdOsMemoryRead(host, \"GD2JS_MEMORY_FREE\", 2048))],",
        "    [\"available\", variantInt($gdOsMemoryRead(host, \"GD2JS_MEMORY_AVAILABLE\", 2048))],",
        "    [\"stack\", variantInt($gdOsMemoryRead(host, \"GD2JS_MEMORY_STACK\", 512))]",
        "  ], \"Variant\");",
        "}",
        "",
      ]
    : [];
  const osKeycodeHelper = sets.osKeycodeHelper
    ? [
        "const $gdOsKeycodeNames: readonly (readonly [number, string])[] = [",
        "  [0, \"\"], [4194304, \"�\"], [4194305, \"Escape\"], [4194306, \"Tab\"], [4194307, \"Backtab\"], [4194308, \"Backspace\"], [4194309, \"Enter\"], [4194310, \"Kp Enter\"],",
        "  [4194311, \"Insert\"], [4194312, \"Delete\"], [4194313, \"Pause\"], [4194314, \"Print\"], [4194315, \"SysReq\"], [4194316, \"Clear\"], [4194317, \"Home\"], [4194318, \"End\"],",
        "  [4194319, \"Left\"], [4194320, \"Up\"], [4194321, \"Right\"], [4194322, \"Down\"], [4194323, \"PageUp\"], [4194324, \"PageDown\"], [4194325, \"Shift\"], [4194326, \"Ctrl\"],",
        "  [4194327, \"Windows\"], [4194328, \"Alt\"], [4194329, \"CapsLock\"], [4194330, \"NumLock\"], [4194331, \"ScrollLock\"], [4194332, \"F1\"], [4194333, \"F2\"], [4194334, \"F3\"],",
        "  [4194335, \"F4\"], [4194336, \"F5\"], [4194337, \"F6\"], [4194338, \"F7\"], [4194339, \"F8\"], [4194340, \"F9\"], [4194341, \"F10\"], [4194342, \"F11\"],",
        "  [4194343, \"F12\"], [4194344, \"F13\"], [4194345, \"F14\"], [4194346, \"F15\"], [4194347, \"F16\"], [4194348, \"F17\"], [4194349, \"F18\"], [4194350, \"F19\"],",
        "  [4194351, \"F20\"], [4194352, \"F21\"], [4194353, \"F22\"], [4194354, \"F23\"], [4194355, \"F24\"], [4194356, \"F25\"], [4194357, \"F26\"], [4194358, \"F27\"],",
        "  [4194359, \"F28\"], [4194360, \"F29\"], [4194361, \"F30\"], [4194362, \"F31\"], [4194363, \"F32\"], [4194364, \"F33\"], [4194365, \"F34\"], [4194366, \"F35\"],",
        "  [4194433, \"Kp Multiply\"], [4194434, \"Kp Divide\"], [4194435, \"Kp Subtract\"], [4194436, \"Kp Period\"], [4194437, \"Kp Add\"], [4194438, \"Kp 0\"], [4194439, \"Kp 1\"], [4194440, \"Kp 2\"],",
        "  [4194441, \"Kp 3\"], [4194442, \"Kp 4\"], [4194443, \"Kp 5\"], [4194444, \"Kp 6\"], [4194445, \"Kp 7\"], [4194446, \"Kp 8\"], [4194447, \"Kp 9\"], [4194370, \"Menu\"],",
        "  [4194371, \"Hyper\"], [4194373, \"Help\"], [4194376, \"Back\"], [4194377, \"Forward\"], [4194378, \"Stop\"], [4194379, \"Refresh\"], [4194380, \"VolumeDown\"], [4194381, \"VolumeMute\"],",
        "  [4194382, \"VolumeUp\"], [4194388, \"MediaPlay\"], [4194389, \"MediaStop\"], [4194390, \"MediaPrevious\"], [4194391, \"MediaNext\"], [4194392, \"MediaRecord\"], [4194393, \"HomePage\"], [4194394, \"Favorites\"],",
        "  [4194395, \"Search\"], [4194396, \"StandBy\"], [4194397, \"OpenURL\"], [4194398, \"LaunchMail\"], [4194399, \"LaunchMedia\"], [4194400, \"Launch0\"], [4194401, \"Launch1\"], [4194402, \"Launch2\"],",
        "  [4194403, \"Launch3\"], [4194404, \"Launch4\"], [4194405, \"Launch5\"], [4194406, \"Launch6\"], [4194407, \"Launch7\"], [4194408, \"Launch8\"], [4194409, \"Launch9\"], [4194410, \"LaunchA\"],",
        "  [4194411, \"LaunchB\"], [4194412, \"LaunchC\"], [4194413, \"LaunchD\"], [4194414, \"LaunchE\"], [4194415, \"LaunchF\"], [4194416, \"Globe\"], [4194417, \"On-screen keyboard\"], [4194418, \"JIS Eisu\"],",
        "  [4194419, \"JIS Kana\"], [8388607, \"Unknown\"], [32, \"Space\"], [33, \"Exclam\"], [34, \"QuoteDbl\"], [35, \"NumberSign\"], [36, \"Dollar\"], [37, \"Percent\"],",
        "  [38, \"Ampersand\"], [39, \"Apostrophe\"], [40, \"ParenLeft\"], [41, \"ParenRight\"], [42, \"Asterisk\"], [43, \"Plus\"], [44, \"Comma\"], [45, \"Minus\"],",
        "  [46, \"Period\"], [47, \"Slash\"], [48, \"0\"], [49, \"1\"], [50, \"2\"], [51, \"3\"], [52, \"4\"], [53, \"5\"],",
        "  [54, \"6\"], [55, \"7\"], [56, \"8\"], [57, \"9\"], [58, \"Colon\"], [59, \"Semicolon\"], [60, \"Less\"], [61, \"Equal\"],",
        "  [62, \"Greater\"], [63, \"Question\"], [64, \"At\"], [65, \"A\"], [66, \"B\"], [67, \"C\"], [68, \"D\"], [69, \"E\"],",
        "  [70, \"F\"], [71, \"G\"], [72, \"H\"], [73, \"I\"], [74, \"J\"], [75, \"K\"], [76, \"L\"], [77, \"M\"],",
        "  [78, \"N\"], [79, \"O\"], [80, \"P\"], [81, \"Q\"], [82, \"R\"], [83, \"S\"], [84, \"T\"], [85, \"U\"],",
        "  [86, \"V\"], [87, \"W\"], [88, \"X\"], [89, \"Y\"], [90, \"Z\"], [91, \"BracketLeft\"], [92, \"BackSlash\"], [93, \"BracketRight\"],",
        "  [94, \"AsciiCircum\"], [95, \"UnderScore\"], [96, \"QuoteLeft\"], [123, \"BraceLeft\"], [124, \"Bar\"], [125, \"BraceRight\"], [126, \"AsciiTilde\"], [165, \"Yen\"],",
        "  [167, \"Section\"]",
        "];",
        "function $gdOsKeycodeName(base: number): string {",
        "  for (const $entry of $gdOsKeycodeNames) {",
        "    if ($entry[0] === base) return $entry[1];",
        "  }",
        "  if (base > 0 && base <= 0x10ffff && (base & 0x400000) === 0) return String.fromCodePoint(base);",
        "  return \"\";",
        "}",
        "function $gdOsGetKeycodeString(keycode: number): string {",
        "  const $code = Math.trunc(keycode);",
        "  const $base = $code & 0x7fffff;",
        "  let $prefix = \"\";",
        "  if (($code & 0x01000000) !== 0 || ($code & 0x10000000) !== 0) $prefix += \"Ctrl+\";",
        "  if (($code & 0x02000000) !== 0) $prefix += \"Shift+\";",
        "  if (($code & 0x04000000) !== 0) $prefix += \"Alt+\";",
        "  if (($code & 0x08000000) !== 0) $prefix += \"Meta+\";",
        "  return $prefix + $gdOsKeycodeName($base);",
        "}",
        "function $gdOsIsKeycodeUnicode(keycode: number): boolean {",
        "  const $base = Math.trunc(keycode) & 0x7fffff;",
        "  if ($base === 0 || $base === 0x400000 || $base === 0x7fffff) return true;",
        "  return ($base & 0x400000) === 0;",
        "}",
        "function $gdOsFindKeycodeFromString(text: string): number {",
        "  const $needle = text.toLowerCase();",
        "  for (const $entry of $gdOsKeycodeNames) {",
        "    if ($entry[1].toLowerCase() === $needle) return $entry[0];",
        "  }",
        "  return 0;",
        "}",
        "",
      ]
    : [];
  const projectSettingsHelper = sets.projectSettingsHelper
    ? [
        "let $gdProjectSettingsHost: Host | null = null;",
        "let $gdProjectSettingsValues = new Map<string, Variant>();",
        "let $gdProjectSettingsOrders = new Map<string, number>();",
        "function $gdProjectSettingsReset(host: Host): void {",
        "  if ($gdProjectSettingsHost !== host) {",
        "    $gdProjectSettingsHost = host;",
        "    $gdProjectSettingsValues = new Map<string, Variant>();",
        "    $gdProjectSettingsOrders = new Map<string, number>();",
        "  }",
        "}",
        "function $gdProjectSettingsGet(host: Host, name: string, fallback: Variant): Variant {",
        "  $gdProjectSettingsReset(host);",
        "  const $value = $gdProjectSettingsValues.get(name);",
        "  return $value === undefined ? fallback : $value;",
        "}",
        "function $gdProjectSettingsSet(host: Host, name: string, value: Variant): void {",
        "  $gdProjectSettingsReset(host);",
        "  if (value.kind === \"null\") $gdProjectSettingsValues.delete(name);",
        "  else $gdProjectSettingsValues.set(name, value);",
        "}",
        "function $gdProjectSettingsHas(host: Host, name: string): boolean {",
        "  $gdProjectSettingsReset(host);",
        "  return $gdProjectSettingsValues.has(name);",
        "}",
        "function $gdProjectSettingsClear(host: Host, name: string): void {",
        "  $gdProjectSettingsReset(host);",
        "  $gdProjectSettingsValues.delete(name);",
        "}",
        "function $gdProjectSettingsSetOrder(host: Host, name: string, position: number): void {",
        "  $gdProjectSettingsReset(host);",
        "  $gdProjectSettingsOrders.set(name, Math.trunc(position));",
        "}",
        "function $gdProjectSettingsGetOrder(host: Host, name: string): number {",
        "  $gdProjectSettingsReset(host);",
        "  return $gdProjectSettingsOrders.get(name) ?? 0;",
        "}",
        "",
      ]
    : [];
  const projectSettingsPathHelper =
    sets.projectSettingsGlobalizeHelper || sets.projectSettingsLocalizeHelper
      ? [
          "function $gdProjectSettingsProjectRoot(host: Host): string {",
          "  const $raw = host.os.getEnvironment(\"GD2JS_PROJECT_ROOT\");",
          "  if ($raw === \"\") return \"\";",
          "  return gdStringSimplifyPath($raw);",
          "}",
          "",
        ]
      : [];
  const projectSettingsGlobalizeHelper = sets.projectSettingsGlobalizeHelper
    ? [
        "function $gdProjectSettingsJoinPath(base: string, rest: string): string {",
        "  const $normalized = base.split(\"\\\\\").join(\"/\");",
        "  if ($normalized === \"\") return \"\";",
        "  if (rest === \"\") return $normalized.endsWith(\"/\") ? $normalized : $normalized + \"/\";",
        "  return $normalized.endsWith(\"/\") ? $normalized + rest : $normalized + \"/\" + rest;",
        "}",
        "function $gdProjectSettingsGlobalize(host: Host, path: string): string {",
        "  if (path.startsWith(\"user://\")) return $gdProjectSettingsJoinPath(host.os.getUserDataDir(), path.slice(7));",
        "  if (path.startsWith(\"res://\")) {",
        "    const $root = $gdProjectSettingsProjectRoot(host);",
        "    if ($root === \"\") return path;",
        "    return $gdProjectSettingsJoinPath($root, path.slice(6));",
        "  }",
        "  return path;",
        "}",
        "",
      ]
    : [];
  const projectSettingsLocalizeHelper = sets.projectSettingsLocalizeHelper
    ? [
        "function $gdProjectSettingsLocalize(host: Host, path: string): string {",
        "  const $simplified = gdStringSimplifyPath(path);",
        "  if ($simplified.includes(\"://\")) return $simplified;",
        "  const $root = $gdProjectSettingsProjectRoot(host);",
        "  if ($root !== \"\") {",
        "    const $prefix = $root.endsWith(\"/\") ? $root : $root + \"/\";",
        "    if ($simplified === $root || $simplified === $prefix) return \"res://\";",
        "    if ($simplified.startsWith($prefix)) return \"res://\" + $simplified.slice($prefix.length);",
        "  }",
        "  if (gdStringIsAbsolutePath($simplified)) return $simplified;",
        "  if ($simplified === \"..\" || $simplified.startsWith(\"../\")) return $simplified;",
        "  return $simplified === \"\" ? \"res://\" : \"res://\" + $simplified;",
        "}",
        "",
      ]
    : [];
  const resourceLoaderHelper = sets.resourceLoaderHelper
    ? [
        "const $gdResourceLoaderAllExtensions: readonly string[] = [\"ogv\", \"gdshaderinc\", \"gdshader\", \"tscn\", \"tres\", \"po\", \"mo\", \"anim\", \"atlastex\", \"curvetex\", \"dpitex\", \"fontdata\", \"lmbake\", \"material\", \"mesh\", \"meshlib\", \"meshtex\", \"mp3str\", \"multimesh\", \"occ\", \"oggvorbisstr\", \"phymat\", \"repl\", \"res\", \"sample\", \"scn\", \"shape\", \"stylebox\", \"tex\", \"theme\", \"translation\", \"image\", \"crt\", \"key\", \"pub\", \"json\", \"gdextension\", \"gd\", \"gdc\", \"ctex\", \"ctexarray\", \"ccube\", \"ccubearray\", \"ctex3d\", \"dds\", \"ktx\", \"ktx2\"];",
        "const $gdResourceLoaderTypeExtensions: Readonly<Record<string, readonly string[]>> = {",
        "  Resource: [\"tscn\", \"tres\", \"anim\", \"atlastex\", \"curvetex\", \"dpitex\", \"fontdata\", \"lmbake\", \"material\", \"mesh\", \"meshlib\", \"meshtex\", \"mp3str\", \"multimesh\", \"occ\", \"oggvorbisstr\", \"phymat\", \"repl\", \"res\", \"sample\", \"scn\", \"shape\", \"stylebox\", \"tex\", \"theme\", \"translation\"],",
        "  Script: [\"tres\", \"res\", \"gd\", \"gdc\"],",
        "  TextFile: [\"tres\"],",
        "  JSON: [\"tres\", \"res\", \"json\"],",
        "  PackedScene: [\"tscn\", \"res\", \"scn\"],",
        "  Texture2D: [\"tres\", \"atlastex\", \"curvetex\", \"dpitex\", \"meshtex\", \"res\", \"tex\", \"dds\", \"ktx\", \"ktx2\"],",
        "  Image: [\"tres\", \"res\", \"image\"],",
        "  AudioStream: [\"tres\", \"mp3str\", \"oggvorbisstr\", \"res\", \"sample\"],",
        "  Shader: [\"gdshader\", \"tres\", \"res\"],",
        "  Material: [\"tres\", \"material\", \"res\"],",
        "};",
        "function $gdResourceLoaderExtensions(type: string): readonly string[] {",
        "  if (type === \"\") return $gdResourceLoaderAllExtensions;",
        "  const $specific = $gdResourceLoaderTypeExtensions[type];",
        "  if ($specific !== undefined) return $specific;",
        "  return [\"tres\"];",
        "}",
        "function $gdResourceLoaderPathExtension(path: string): string {",
        "  const $slash = path.lastIndexOf(\"/\");",
        "  const $dot = path.lastIndexOf(\".\");",
        "  if ($dot <= $slash + 1) return \"\";",
        "  return path.slice($dot + 1).toLowerCase();",
        "}",
        "function $gdResourceLoaderExists(host: Host, path: string, hint: string): boolean {",
        "  const $localPath = path.startsWith(\"uid://\") ? $gdResourceUidResolve(host, path) : path;",
        "  if ($localPath === \"\" || !host.fs.exists($localPath)) return false;",
        "  const $ext = $gdResourceLoaderPathExtension($localPath);",
        "  return $gdResourceLoaderExtensions(hint).includes($ext);",
        "}",
        "function $gdResourceLoaderExtensionsForType(type: string): GdPackedStringArray {",
        "  return new GdPackedStringArray($gdResourceLoaderExtensions(type));",
        "}",
        "function $gdResourceLoaderListDirectory(host: Host, directoryPath: string): GdPackedStringArray {",
        "  const $handle = host.fs.openDir(directoryPath);",
        "  if ($handle === null) return new GdPackedStringArray();",
        "  const $entries: string[] = [];",
        "  for (const $name of host.fs.listFiles($handle)) {",
        "    if ($gdResourceLoaderAllExtensions.includes($gdResourceLoaderPathExtension($name))) $entries.push($name);",
        "  }",
        "  for (const $name of host.fs.listDirs($handle)) $entries.push($name + \"/\");",
        "  $entries.sort();",
        "  return new GdPackedStringArray($entries);",
        "}",
        "",
      ]
    : [];
  const osEnvHelper = sets.osEnvHelper
    ? [
        "let $gdOsEnvHost: Host | null = null;",
        "let $gdOsEnvOverrides = new Map<string, string | null>();",
        "function $gdOsEnvReset(host: Host): void {",
        "  if ($gdOsEnvHost !== host) {",
        "    $gdOsEnvHost = host;",
        "    $gdOsEnvOverrides = new Map<string, string | null>();",
        "  }",
        "}",
        "function $gdOsEnvGet(host: Host, key: string): string {",
        "  $gdOsEnvReset(host);",
        "  if ($gdOsEnvOverrides.has(key)) {",
        "    const $value = $gdOsEnvOverrides.get(key);",
        "    return $value === null || $value === undefined ? \"\" : $value;",
        "  }",
        "  return host.os.getEnvironment(key);",
        "}",
        "function $gdOsEnvHas(host: Host, key: string): boolean {",
        "  $gdOsEnvReset(host);",
        "  if ($gdOsEnvOverrides.has(key)) return $gdOsEnvOverrides.get(key) !== null;",
        "  return host.os.hasEnvironment(key);",
        "}",
        "function $gdOsEnvSet(host: Host, key: string, value: string): void {",
        "  $gdOsEnvReset(host);",
        "  $gdOsEnvOverrides.set(key, value);",
        "}",
        "function $gdOsEnvUnset(host: Host, key: string): void {",
        "  $gdOsEnvReset(host);",
        "  $gdOsEnvOverrides.set(key, null);",
        "}",
        "",
      ]
    : [];
  const resourceLoaderDependenciesHelper = sets.resourceLoaderDependenciesHelper
    ? [
        "function $gdResourceLoaderHeaderAttribute(line: string, key: string): string {",
        "  const $needle = key + \"=\\\"\";",
        "  const $start = line.indexOf($needle);",
        "  if ($start < 0) return \"\";",
        "  const $valueStart = $start + $needle.length;",
        "  const $end = line.indexOf(\"\\\"\", $valueStart);",
        "  if ($end < 0) return \"\";",
        "  return line.slice($valueStart, $end);",
        "}",
        "function $gdResourceLoaderDependencies(host: Host, path: string): GdPackedStringArray {",
        "  const $localPath = path.startsWith(\"uid://\") ? $gdResourceUidResolve(host, path) : path;",
        "  if ($localPath === \"\") return new GdPackedStringArray();",
        "  const $slash = $localPath.lastIndexOf(\"/\");",
        "  const $dot = $localPath.lastIndexOf(\".\");",
        "  const $ext = $dot <= $slash + 1 ? \"\" : $localPath.slice($dot + 1).toLowerCase();",
        "  if ($ext !== \"tres\" && $ext !== \"tscn\") return new GdPackedStringArray();",
        "  if (!host.fs.exists($localPath)) return new GdPackedStringArray();",
        "  const $handle = host.fs.open($localPath, \"read\");",
        "  if ($handle === null) return new GdPackedStringArray();",
        "  const $text = host.fs.readAll($handle);",
        "  host.fs.close($handle);",
        "  const $dependencies: string[] = [];",
        "  for (const $rawLine of $text.split(\"\\n\")) {",
        "    const $line = $rawLine.trim();",
        "    if (!$line.startsWith(\"[ext_resource\")) continue;",
        "    const $uid = $gdResourceLoaderHeaderAttribute($line, \"uid\");",
        "    const $depPath = $gdResourceLoaderHeaderAttribute($line, \"path\");",
        "    if ($depPath === \"\") continue;",
        "    $dependencies.push($uid === \"\" ? $depPath : $uid + \"::::\" + $depPath);",
        "  }",
        "  return new GdPackedStringArray($dependencies);",
        "}",
        "",
      ]
    : [];
  const nodeMethodListHelper = sets.sceneMethodListHelper
    ? [
        `const $gdNodeMethodListJson = ${emitMetadataStringLiteral(NODE_METHOD_LIST_JSON)};`,
        "function $gdNodeMethodListBox(raw: object | number | string | boolean | null | undefined): Variant {",
        "  if (raw instanceof GdArray) {",
        "    const $items: Variant[] = [];",
        "    for (const $item of raw.values()) $items.push($gdNodeMethodListBox($item as never));",
        "    return ({ kind: \"array\", value: new GdArray($items, \"Variant\") } as never as Variant);",
        "  }",
        "  if (raw instanceof GdDict) {",
        "    const $entries: [string, Variant][] = [];",
        "    for (const $key of raw.keys()) $entries.push([String($key), $gdNodeMethodListBox(raw.get($key) as never)]);",
        "    return ({ kind: \"dict\", value: new GdDict($entries, \"Variant\") } as never as Variant);",
        "  }",
        "  if (typeof raw === \"string\") return variantString(raw);",
        "  if (typeof raw === \"number\") return Number.isInteger(raw) ? variantInt(raw) : variantFloat(raw);",
        "  if (typeof raw === \"boolean\") return variantBool(raw);",
        "  if (raw !== null && raw !== undefined && typeof raw === \"object\") {",
        "    const $meta = raw as never as { kind?: string; value?: object | number | string | boolean | null };",
        "    if ($meta.kind === \"float\" || $meta.kind === \"int\") { const $n = Number($meta.value ?? 0); return Number.isInteger($n) ? variantInt($n) : variantFloat($n); }",
        "    if ($meta.kind === \"string\") return variantString(String($meta.value ?? \"\"));",
        "    if ($meta.kind === \"bool\") return variantBool(Boolean($meta.value));",
        "    if ($meta.kind === \"null\") return variantNull();",
        "    if ($meta.kind !== undefined) return raw as never as Variant;",
        "  }",
        "  return variantNull();",
        "}",
        "function $gdNodeMethodList(): GdArray {",
        "  const $source = (gdJsonParse($gdNodeMethodListJson) as never as { rawValue: GdArray }).rawValue;",
        "  const $items: Variant[] = [];",
        "  for (const $item of $source.values()) $items.push($gdNodeMethodListBox($item as never));",
        "  return new GdArray($items, \"Variant\");",
        "}",
        "",
      ]
    : sets.sceneNodeHelper
      ? [
          "function $gdNodeMethodList(): GdArray { return new GdArray([], \"Variant\"); }",
          "",
        ]
      : [];
  const sceneNodeHelper = sets.sceneNodeHelper
    ? [
        "class $GdSceneNode {",
        "  name: string;",
        "  type: string;",
        "  parentPath: string;",
        "  parent: $GdSceneNode | null = null;",
        "  owner: $GdSceneNode | null = null;",
        "  children: $GdSceneNode[] = [];",
        "  props: Map<string, object | number | string | boolean | null | undefined> = new Map();",
        "  meta: { [key: string]: object | number | string | boolean | null | undefined } = {};",
        "  groups: string[] = [];",
        "  persistentGroups: string[] = [];",
        "  sceneFilePath: string = \"\";",
        "  instancePath: string = \"\";",
        "  instanceScene: object | number | string | boolean | null | undefined = undefined;",
        "  editorDescription: string = \"\";",
        "  uniqueNameInOwner: boolean = false;",
        "  processing: boolean = false;",
        "  physicsProcessing: boolean = false;",
        "  processingInput: boolean = false;",
        "  processingUnhandledInput: boolean = false;",
        "  processingUnhandledKeyInput: boolean = false;",
        "  processingShortcutInput: boolean = false;",
        "  processingInternal: boolean = false;",
        "  physicsProcessingInternal: boolean = false;",
        "  scriptValue: object | number | string | boolean | null | undefined = undefined;",
        "  signals: Map<string, $GdSignal> = new Map();",
        "  userSignals: Set<string> = new Set();",
        "  userSignalArgs: Map<string, { name: string; type: number }[]> = new Map();",
        "  constructor(name: string, type: string, parentPath: string) { this.name = name; this.type = type; this.parentPath = parentPath; }",
        "  $gdSetProperty(name: string, value: object | number | string | boolean | null | undefined): void {",
        "    if (name === \"owner\") { this.owner = value instanceof $GdSceneNode ? value : null; return; }",
        "    const $raw = typeof value === \"object\" && value !== null && \"kind\" in value ? (value as never as { value?: object | number | string | boolean | null }).value : value;",
        "    this.props.set(name, value);",
        "    (this as never as { [key: string]: object | number | string | boolean | null | undefined })[name] = value;",
        "    if (name === \"script\") this.scriptValue = value;",
        "    if (name === \"editor_description\") this.editorDescription = $raw === undefined || $raw === null ? \"\" : String($raw);",
        "    if (name === \"scene_file_path\") this.sceneFilePath = $raw === undefined || $raw === null ? \"\" : String($raw);",
        "    if (name === \"unique_name_in_owner\") this.uniqueNameInOwner = Boolean($raw);",
        "  }",
        "  get_class(_host: Host): string { return this.type; }",
        "  is_class(_host: Host, className: string): boolean { const $name = String(className); return $name === this.type || $name === \"Node\" || $name === \"Object\"; }",
        "  get_name(_host: Host): string { return this.name; }",
        "  set_name(_host: Host, name: string): void { this.name = String(name); (this as never as { [key: string]: object | number | string | boolean | null | undefined })[\"name\"] = this.name; }",
        "  get_child_count(_host: Host, includeInternal: boolean = false): number { void includeInternal; return this.children.length; }",
        "  get_child(_host: Host, index: number, includeInternal: boolean = false): $GdSceneNode | null { void includeInternal; const $i = Math.trunc(index); const $resolved = $i < 0 ? this.children.length + $i : $i; return this.children[$resolved] ?? null; }",
        "  get_index(_host: Host, includeInternal: boolean = false): number { void includeInternal; return this.parent === null ? -1 : this.parent.children.indexOf(this); }",
        "  is_inside_tree(_host: Host): boolean { return false; }",
        "  is_ancestor_of(_host: Host, node: $GdSceneNode | null): boolean { let $current = node === null || node === undefined ? null : node.parent; while ($current !== null) { if ($current === this) return true; $current = $current.parent; } return false; }",
        "  find_child(_host: Host, pattern: string, recursive: boolean = true, owned: boolean = true): $GdSceneNode | null { for (const $child of this.children) { if ((!owned || $child.owner !== null) && gdStringMatch($child.name, String(pattern), true)) return $child; if (recursive) { const $found = $child.find_child(_host, pattern, recursive, owned); if ($found !== null) return $found; } } return null; }",
        "  find_children(_host: Host, pattern: string, typeName: string = \"\", recursive: boolean = true, owned: boolean = true): GdArray { const $items: Variant[] = []; const $collect = ($current: $GdSceneNode): void => { for (const $child of $current.children) { if ((!owned || $child.owner !== null) && (typeName === \"\" || $child.type === typeName) && gdStringMatch($child.name, String(pattern), true)) $items.push(({ kind: \"json\", printValue: \"<Node#-1>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $child } as never as Variant)); if (recursive) $collect($child); } }; $collect(this); return new GdArray($items, \"Variant\"); }",
        "  find_parent(_host: Host, pattern: string): $GdSceneNode | null { let $current = this.parent; while ($current !== null) { if (gdStringMatch($current.name, String(pattern), true)) return $current; $current = $current.parent; } return null; }",
        "  reparent(_host: Host, newParent: $GdSceneNode | null, keepGlobalTransform: boolean = true): void { void keepGlobalTransform; if (newParent === null || newParent === undefined || newParent === this) return; if (this.parent !== null) { const $oldIndex = this.parent.children.indexOf(this); if ($oldIndex >= 0) this.parent.children.splice($oldIndex, 1); } this.parent = newParent; newParent.children.push(this); }",
        "  move_child(_host: Host, childNode: $GdSceneNode | null, toIndex: number): void { if (childNode === null || childNode === undefined) return; const $index = this.children.indexOf(childNode); if ($index < 0) return; this.children.splice($index, 1); const $target = Math.max(0, Math.min(this.children.length, Math.trunc(toIndex))); this.children.splice($target, 0, childNode); }",
        "  set_owner(_host: Host, owner: $GdSceneNode | null): void { this.owner = owner === undefined ? null : owner; }",
        "  get_owner(_host: Host): $GdSceneNode | null { return this.owner; }",
        "  set_scene_file_path(_host: Host, path: string): void { this.sceneFilePath = String(path); }",
        "  get_scene_file_path(_host: Host): string { return this.sceneFilePath; }",
        "  set_editor_description(_host: Host, text: string): void { this.editorDescription = String(text); }",
        "  get_editor_description(_host: Host): string { return this.editorDescription; }",
        "  set_unique_name_in_owner(_host: Host, enable: boolean): void { this.uniqueNameInOwner = Boolean(enable); }",
        "  is_unique_name_in_owner(_host: Host): boolean { return this.uniqueNameInOwner; }",
        "  set_process(_host: Host, enable: boolean): void { this.processing = Boolean(enable); }",
        "  is_processing(_host: Host): boolean { return this.processing; }",
        "  set_physics_process(_host: Host, enable: boolean): void { this.physicsProcessing = Boolean(enable); }",
        "  is_physics_processing(_host: Host): boolean { return this.physicsProcessing; }",
        "  set_process_input(_host: Host, enable: boolean): void { this.processingInput = Boolean(enable); }",
        "  is_processing_input(_host: Host): boolean { return this.processingInput; }",
        "  set_process_unhandled_input(_host: Host, enable: boolean): void { this.processingUnhandledInput = Boolean(enable); }",
        "  is_processing_unhandled_input(_host: Host): boolean { return this.processingUnhandledInput; }",
        "  set_process_unhandled_key_input(_host: Host, enable: boolean): void { this.processingUnhandledKeyInput = Boolean(enable); }",
        "  is_processing_unhandled_key_input(_host: Host): boolean { return this.processingUnhandledKeyInput; }",
        "  set_process_shortcut_input(_host: Host, enable: boolean): void { this.processingShortcutInput = Boolean(enable); }",
        "  is_processing_shortcut_input(_host: Host): boolean { return this.processingShortcutInput; }",
        "  set_process_internal(_host: Host, enable: boolean): void { this.processingInternal = Boolean(enable); }",
        "  is_processing_internal(_host: Host): boolean { return this.processingInternal; }",
        "  set_physics_process_internal(_host: Host, enable: boolean): void { this.physicsProcessingInternal = Boolean(enable); }",
        "  is_physics_processing_internal(_host: Host): boolean { return this.physicsProcessingInternal; }",
        "  get_path_to(_host: Host, node: $GdSceneNode | null, useUniquePath: boolean = false): string { void useUniquePath; if (node === null || node === undefined) return \"\"; if (node === this) return \".\"; const $selfPath: $GdSceneNode[] = []; let $current: $GdSceneNode | null = this; while ($current !== null) { $selfPath.unshift($current); $current = $current.parent; } const $otherPath: $GdSceneNode[] = []; $current = node; while ($current !== null) { $otherPath.unshift($current); $current = $current.parent; } let $common = 0; while ($common < $selfPath.length && $common < $otherPath.length && $selfPath[$common] === $otherPath[$common]) $common += 1; const $parts: string[] = []; for (let $i = $common; $i < $selfPath.length; $i += 1) $parts.push(\"..\"); for (let $i = $common; $i < $otherPath.length; $i += 1) { const $part = $otherPath[$i]; if ($part !== undefined) $parts.push($part.name); } return $parts.length === 0 ? \".\" : $parts.join(\"/\"); }",
        "  get_tree_string(_host: Host): string { const $lines: string[] = [\".\"]; const $visit = ($node: $GdSceneNode, $prefix: string): void => { for (const $child of $node.children) { const $path = $prefix === \"\" ? $child.name : $prefix + \"/\" + $child.name; $lines.push($path); $visit($child, $path); } }; $visit(this, \"\"); return $lines.join(\"\\n\") + \"\\n\"; }",
        "  get_tree_string_pretty(_host: Host): string { const $lines: string[] = [\" ┖╴\" + this.name]; const $visit = ($node: $GdSceneNode, $prefix: string): void => { for (let $i = 0; $i < $node.children.length; $i += 1) { const $child = $node.children[$i]; if ($child === undefined) continue; const $last = $i === $node.children.length - 1; $lines.push($prefix + ($last ? \"┖╴\" : \"┠╴\") + $child.name); $visit($child, $prefix + ($last ? \"    \" : \"┃  \")); } }; $visit(this, \"    \"); return $lines.join(\"\\n\") + \"\\n\"; }",
        "  print_tree(_host: Host): void { gdPrint(_host, [this.get_tree_string(_host)]); }",
        "  print_tree_pretty(_host: Host): void { gdPrint(_host, [this.get_tree_string_pretty(_host)]); }",
        "  duplicate(_host: Host, flags: number = 15): $GdSceneNode { const $copyFlags = Math.trunc(flags); const $clone = ($source: $GdSceneNode): $GdSceneNode => { const $copy = new $GdSceneNode($source.name, $source.type, $source.parentPath); for (const $key of $source.props.keys()) { if ($key === \"script\" && ($copyFlags & 4) === 0) continue; const $value = $source.props.get($key); if ($value !== undefined) $copy.$gdSetProperty($key, $value); } for (const $metaKey of Object.keys($source.meta)) { const $metaValue = $source.meta[$metaKey]; if ($metaValue !== undefined) $copy.meta[$metaKey] = $metaValue; } if (($copyFlags & 2) !== 0) { $copy.groups = $source.groups.slice(); $copy.persistentGroups = $source.persistentGroups.slice(); } if (($copyFlags & 4) !== 0) { $copy.scriptValue = $source.scriptValue; if ($source.scriptValue !== undefined) ($copy as never as { [key: string]: object | number | string | boolean | null | undefined })[\"script\"] = $source.scriptValue; } $copy.editorDescription = $source.editorDescription; $copy.uniqueNameInOwner = $source.uniqueNameInOwner; for (const $child of $source.children) { const $childCopy = $clone($child); $childCopy.parent = $copy; $copy.children.push($childCopy); } return $copy; }; return $clone(this); }",
        "  remove_child(_host: Host, node: $GdSceneNode | null): void { if (node === null || node === undefined) return; const $index = this.children.indexOf(node); if ($index >= 0) this.children.splice($index, 1); node.parent = null; }",
        "  add_child(_host: Host, node: $GdSceneNode | null, forceReadableName: boolean = false, internal: number = 0): void { void forceReadableName; void internal; if (node === null || node === undefined) return; if (node.parent !== null) { const $oldIndex = node.parent.children.indexOf(node); if ($oldIndex >= 0) node.parent.children.splice($oldIndex, 1); } node.parent = this; this.children.push(node); }",
        "  add_sibling(_host: Host, sibling: $GdSceneNode | null, forceReadableName: boolean = false): void { void forceReadableName; if (sibling === null || sibling === undefined || this.parent === null) return; if (sibling.parent !== null) { const $oldIndex = sibling.parent.children.indexOf(sibling); if ($oldIndex >= 0) sibling.parent.children.splice($oldIndex, 1); } const $index = this.parent.children.indexOf(this); sibling.parent = this.parent; this.parent.children.splice($index + 1, 0, sibling); }",
        "  get_children(_host: Host): GdArray { return new GdArray(this.children.map((child) => ({ kind: \"json\", printValue: \"<Node#-1>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: child } as never as Variant)), \"Variant\"); }",
        "  get_parent(_host: Host): $GdSceneNode | null { return this.parent; }",
        "  get_script(_host: Host): object | number | string | boolean | null | undefined { return this.scriptValue === undefined ? null : this.scriptValue; }",
        "  set_script(_host: Host, value: object | number | string | boolean | null | undefined): void { this.scriptValue = value; (this as never as { [key: string]: object | number | string | boolean | null | undefined })[\"script\"] = value; }",
        "  get(_host: Host, name: string, fallback: object | number | string | boolean | null = null): object | number | string | boolean | null { const $value = this.props.get(name); return $value === undefined ? fallback : $value; }",
        "  set(_host: Host, name: string, value: object | number | string | boolean | null): void { this.$gdSetProperty(name, value); }",
        "  get_meta(_host: Host, name: string, fallback: object | number | string | boolean | null = null): object | number | string | boolean | null { const $value = this.meta[name]; return $value === undefined ? fallback : $value; }",
        "  set_meta(_host: Host, name: string, value: object | number | string | boolean | null): void { this.meta[name] = value; }",
        "  has_meta(_host: Host, name: string): boolean { return this.meta[name] !== undefined; }",
        "  remove_meta(_host: Host, name: string): void { delete this.meta[name]; }",
        "  get_meta_list(_host: Host): GdArray { return new GdArray(Object.keys(this.meta).map((key) => ({ kind: \"string\", value: key, $stringKind: \"stringName\" } as never as Variant)), \"Variant\"); }",
        "  call_deferred(_host: Host, method: string, ...args: (object | number | string | boolean | null | undefined)[]): void { const $name = String(method); const $deferredArgs = args.slice(); $gdDeferCall(() => { const $methods = this as never as { [key: string]: (host: Host, ...a: never[]) => object | number | string | boolean | null | undefined }; const $fn = $methods[$name]; if (typeof $fn !== \"function\") return; $fn.call(this, _host, ...($deferredArgs as never[])); }); }",
        "  set_deferred(_host: Host, property: string, value: object | number | string | boolean | null | undefined): void { const $name = String(property); $gdDeferCall(() => { this.$gdSetProperty($name, value); }); }",
        "  $getSignal(name: string): $GdSignal { let $signal = this.signals.get(name); if ($signal === undefined) { $signal = new $GdSignal(name, this); this.signals.set(name, $signal); } return $signal; }",
        "  add_user_signal(_host: Host, signalName: string, args: object | number | string | boolean | null | undefined = undefined): void { const $name = String(signalName); const $defs: { name: string; type: number }[] = []; if (args instanceof GdArray) { for (const $item of args.values()) { let $dict: GdDict | null = null; if ($item instanceof GdDict) $dict = $item; else { const $itemMeta = $item as never as { kind?: string; value?: GdDict }; if ($itemMeta.kind === \"dict\" && $itemMeta.value instanceof GdDict) $dict = $itemMeta.value; } if ($dict === null) continue; const $nameRaw = $dict.get(\"name\"); const $typeRaw = $dict.get(\"type\"); const $nameValue = $nameRaw !== null && typeof $nameRaw === \"object\" && \"value\" in $nameRaw ? ($nameRaw as never as { value?: object | number | string | boolean | null }).value : $nameRaw; const $typeValue = $typeRaw !== null && typeof $typeRaw === \"object\" && \"value\" in $typeRaw ? ($typeRaw as never as { value?: object | number | string | boolean | null }).value : $typeRaw; $defs.push({ name: $nameValue === undefined || $nameValue === null ? \"\" : String($nameValue), type: $typeValue === undefined || $typeValue === null ? 0 : Math.trunc(Number($typeValue)) }); } } this.userSignals.add($name); this.userSignalArgs.set($name, $defs); this.$getSignal($name); }",
        "  remove_user_signal(_host: Host, signalName: string, args: object | number | string | boolean | null | undefined = undefined): void { void args; const $name = String(signalName); this.userSignals.delete($name); this.userSignalArgs.delete($name); this.signals.delete($name); }",
        "  has_user_signal(_host: Host, signalName: string): boolean { return this.userSignals.has(String(signalName)); }",
        "  has_signal(_host: Host, signalName: string): boolean { const $name = String(signalName); return this.userSignals.has($name) || [\"script_changed\", \"property_list_changed\", \"ready\", \"renamed\", \"tree_entered\", \"tree_exiting\", \"tree_exited\", \"child_entered_tree\", \"child_exiting_tree\", \"child_order_changed\", \"replacing_by\", \"editor_description_changed\", \"editor_state_changed\"].includes($name); }",
        "  connect(_host: Host, signalName: string, callable: object | number | string | boolean | null | undefined, flags: number = 0): number { const $name = String(signalName); if (!this.has_signal(_host, $name) || typeof callable !== \"function\") return 1; const $signal = this.$getSignal($name); $signal.connect(callable as never as (...args: never[]) => void, Math.trunc(flags)); return 0; }",
        "  disconnect(_host: Host, signalName: string, callable: object | number | string | boolean | null | undefined): void { const $signal = this.signals.get(String(signalName)); if ($signal !== undefined && typeof callable === \"function\") $signal.disconnect(callable as never as (...args: never[]) => void); }",
        "  is_connected(_host: Host, signalName: string, callable: object | number | string | boolean | null | undefined): boolean { const $signal = this.signals.get(String(signalName)); if ($signal === undefined || typeof callable !== \"function\") return false; return $signal.is_connected(callable as never as (...args: never[]) => void); }",
        "  emit_signal(_host: Host, signalName: string, ...args: (object | number | string | boolean | null | undefined)[]): number { const $name = String(signalName); const $signal = this.signals.get($name); if ($signal === undefined) return this.has_signal(_host, $name) ? 0 : 2; $signal.emit(...(args as never[])); return 0; }",
        "  get_signal_connection_list(_host: Host, signalName: string): GdArray { const $name = String(signalName); const $signal = this.signals.get($name); const $listeners = $signal === undefined ? [] : $signal.$listeners; const $signalObj = $signal === undefined ? new $GdSignal($name, this) : $signal; const $items: Variant[] = []; for (const $entry of $listeners) { $items.push(({ kind: \"dict\", value: new GdDict([[\"signal\", ({ kind: \"json\", printValue: \"[signal]\", jsonValue: \"null\", rawValue: null, $variantType: \"signal\", $typeCode: 26, $signal: $signalObj } as never as Variant)], [\"callable\", ({ kind: \"json\", printValue: \"<anonymous lambda>(lambda)\", jsonValue: \"null\", rawValue: null, $variantType: \"callable\", $typeCode: 25, $callable: $entry.callback } as never as Variant)], [\"flags\", variantInt($entry.flags)]], \"Variant\") } as never as Variant)); } return new GdArray($items, \"Variant\"); }",
        "  $signalArgEntry(name: string, className: string, typeCode: number): Variant { return ({ kind: \"dict\", value: new GdDict([[\"name\", variantString(name)], [\"class_name\", variantString(className)], [\"type\", variantInt(typeCode)], [\"hint\", variantInt(0)], [\"hint_string\", variantString(\"\")], [\"usage\", variantInt(6)]], \"Variant\") } as never as Variant); }",
        "  $signalEntry(name: string, args: Variant[]): Variant { const $empty: Variant = ({ kind: \"array\", value: new GdArray([], \"Variant\") } as never as Variant); const $returnType: Variant = ({ kind: \"dict\", value: new GdDict([[\"name\", variantString(\"\")], [\"class_name\", variantString(\"\")], [\"type\", variantInt(0)], [\"hint\", variantInt(0)], [\"hint_string\", variantString(\"\")], [\"usage\", variantInt(6)]], \"Variant\") } as never as Variant); return ({ kind: \"dict\", value: new GdDict([[\"name\", variantString(name)], [\"args\", ({ kind: \"array\", value: new GdArray(args, \"Variant\") } as never as Variant)], [\"default_args\", $empty], [\"flags\", variantInt(1)], [\"id\", variantInt(0)], [\"return\", $returnType]], \"Variant\") } as never as Variant); }",
        "  get_signal_list(_host: Host): GdArray { const $entries: Variant[] = [this.$signalEntry(\"ready\", []), this.$signalEntry(\"renamed\", []), this.$signalEntry(\"tree_entered\", []), this.$signalEntry(\"tree_exiting\", []), this.$signalEntry(\"tree_exited\", []), this.$signalEntry(\"child_entered_tree\", [this.$signalArgEntry(\"node\", \"Node\", 24)]), this.$signalEntry(\"child_exiting_tree\", [this.$signalArgEntry(\"node\", \"Node\", 24)]), this.$signalEntry(\"child_order_changed\", []), this.$signalEntry(\"replacing_by\", [this.$signalArgEntry(\"node\", \"Node\", 24)]), this.$signalEntry(\"editor_description_changed\", [this.$signalArgEntry(\"node\", \"Node\", 24)]), this.$signalEntry(\"editor_state_changed\", []), this.$signalEntry(\"script_changed\", []), this.$signalEntry(\"property_list_changed\", [])]; for (const $name of this.userSignalArgs.keys()) { const $defs = this.userSignalArgs.get($name); const $args: Variant[] = []; if ($defs !== undefined) for (const $arg of $defs) $args.push(this.$signalArgEntry($arg.name, \"\", $arg.type)); $entries.push(this.$signalEntry($name, $args)); } return new GdArray($entries, \"Variant\"); }",
        "  $propertyEntry(name: string, className: string, typeCode: number, hint: number, hintString: string, usage: number): Variant { return ({ kind: \"dict\", value: new GdDict([[\"name\", variantString(name)], [\"class_name\", variantString(className)], [\"type\", variantInt(typeCode)], [\"hint\", variantInt(hint)], [\"hint_string\", variantString(hintString)], [\"usage\", variantInt(usage)]], \"Variant\") } as never as Variant); }",
        "  $metaTypeCode(value: object | number | string | boolean | null | undefined): number { if (value === null || value === undefined) return 0; if (typeof value === \"number\") return Number.isInteger(value) ? 2 : 3; if (typeof value === \"boolean\") return 1; if (typeof value === \"string\") return 4; if (value instanceof GdArray) return 28; if (value instanceof GdDict) return 27; const $meta = value as never as { kind?: string; $stringKind?: string }; if ($meta.kind === \"int\") return 2; if ($meta.kind === \"float\") return 3; if ($meta.kind === \"bool\") return 1; if ($meta.kind === \"string\") { if ($meta.$stringKind === \"stringName\") return 21; if ($meta.$stringKind === \"nodePath\") return 22; return 4; } if ($meta.kind === \"array\") return 28; if ($meta.kind === \"dict\") return 27; return 24; }",
        "  get_method_list(_host: Host): GdArray { return $gdNodeMethodList(); }",
        "  get_property_list(_host: Host): GdArray { const $list: Variant[] = [this.$propertyEntry(\"Node\", \"\", 0, 0, \"Node\", 128), this.$propertyEntry(\"name\", \"\", 21, 0, \"\", 0), this.$propertyEntry(\"unique_name_in_owner\", \"\", 1, 0, \"\", 2), this.$propertyEntry(\"scene_file_path\", \"\", 4, 0, \"\", 0), this.$propertyEntry(\"owner\", \"Node\", 24, 17, \"Node\", 0), this.$propertyEntry(\"multiplayer\", \"MultiplayerAPI\", 24, 17, \"MultiplayerAPI\", 0), this.$propertyEntry(\"Process\", \"\", 0, 0, \"process_\", 64), this.$propertyEntry(\"process_mode\", \"\", 2, 2, \"Inherit,Pausable,When Paused,Always,Disabled\", 6), this.$propertyEntry(\"process_priority\", \"\", 2, 0, \"\", 6), this.$propertyEntry(\"process_physics_priority\", \"\", 2, 0, \"\", 6), this.$propertyEntry(\"Thread Group\", \"\", 0, 0, \"process_thread\", 256), this.$propertyEntry(\"process_thread_group\", \"\", 2, 2, \"Inherit,Main Thread,Sub Thread\", 6), this.$propertyEntry(\"process_thread_group_order\", \"\", 2, 0, \"\", 0), this.$propertyEntry(\"process_thread_messages\", \"\", 2, 6, \"Process,Physics Process\", 0), this.$propertyEntry(\"Physics Interpolation\", \"\", 0, 0, \"physics_interpolation_\", 64), this.$propertyEntry(\"physics_interpolation_mode\", \"\", 2, 2, \"Inherit,On,Off\", 6), this.$propertyEntry(\"Auto Translate\", \"\", 0, 0, \"auto_translate_\", 64), this.$propertyEntry(\"auto_translate_mode\", \"\", 2, 2, \"Inherit,Always,Disabled\", 6), this.$propertyEntry(\"Editor Description\", \"\", 0, 0, \"editor_\", 64), this.$propertyEntry(\"editor_description\", \"\", 4, 18, \"\", 6), this.$propertyEntry(\"script\", \"Script\", 24, 17, \"Script\", 1048582)]; for (const $key of Object.keys(this.meta)) $list.push(this.$propertyEntry(\"metadata/\" + $key, \"\", this.$metaTypeCode(this.meta[$key]), 0, \"\", 6)); return new GdArray($list, \"Variant\"); }",
        "  resolve(path: string): $GdSceneNode | null {",
        "    let $current: $GdSceneNode | null = this;",
        "    for (const $part of path.split(\"/\").filter((part) => part !== \"\" && part !== \".\")) {",
        "      if ($current === null) return null;",
        "      if ($part === \"..\") { $current = $current.parent; continue; }",
        "      if ($part.startsWith(\"%\")) {",
        "        const $unique = $part.slice(1);",
        "        const $scope: $GdSceneNode = $current.owner !== null ? $current.owner : $current;",
        "        const $findIn = ($node: $GdSceneNode, $ownerMatch: boolean): $GdSceneNode | null => {",
        "          for (const $child of $node.children) {",
        "            if ($child.uniqueNameInOwner && $child.name === $unique && (!$ownerMatch || $child.owner === $scope)) return $child;",
        "            const $found = $findIn($child, $ownerMatch);",
        "            if ($found !== null) return $found;",
        "          }",
        "          return null;",
        "        };",
        "        let $foundUnique = $findIn($scope, true);",
        "        if ($foundUnique === null && $current !== $scope) $foundUnique = $findIn($current, false);",
        "        $current = $foundUnique;",
        "        continue;",
        "      }",
        "      let $next: $GdSceneNode | null = null;",
        "      for (const $child of $current.children) { if ($child.name === $part) { $next = $child; break; } }",
        "      $current = $next;",
        "    }",
        "    return $current;",
        "  }",
        "  get_node(_host: Host, path: string): $GdSceneNode | null { return this.resolve(String(path)); }",
        "  get_node_or_null(_host: Host, path: string): $GdSceneNode | null { return this.resolve(String(path)); }",
        "  has_node(_host: Host, path: string): boolean { return this.resolve(String(path)) !== null; }",
        "  get_path(_host: Host): string { const $parts: string[] = []; let $current: $GdSceneNode | null = this; while ($current !== null) { $parts.unshift($current.name); $current = $current.parent; } return \"/root/\" + $parts.join(\"/\"); }",
        "  is_in_group(_host: Host, group: string): boolean { return this.groups.includes(String(group)); }",
        "  add_to_group(_host: Host, group: string, persistent: boolean = false): void { const $name = String(group); if (!this.groups.includes($name)) { this.groups.push($name); if (persistent) this.persistentGroups.push($name); } }",
        "  remove_from_group(_host: Host, group: string): void { const $name = String(group); const $index = this.groups.indexOf($name); if ($index >= 0) this.groups.splice($index, 1); const $pindex = this.persistentGroups.indexOf($name); if ($pindex >= 0) this.persistentGroups.splice($pindex, 1); }",
        "  get_groups(_host: Host): GdPackedStringArray { return new GdPackedStringArray(this.groups); }",
        "  free(_host: Host): void { void this; }",
        "  queue_free(_host: Host): void { void this; }",
        "  has_method(_host: Host, method: string): boolean { return [\"call_deferred\", \"set_deferred\", \"get_class\", \"is_class\", \"get_method_list\", \"get_property_list\", \"get_signal_list\", \"get_name\", \"set_name\", \"get_child_count\", \"get_child\", \"get_children\", \"get_parent\", \"get_index\", \"find_child\", \"find_children\", \"find_parent\", \"reparent\", \"move_child\", \"set_owner\", \"get_owner\", \"set_scene_file_path\", \"get_scene_file_path\", \"set_editor_description\", \"get_editor_description\", \"set_unique_name_in_owner\", \"is_unique_name_in_owner\", \"set_process\", \"is_processing\", \"set_physics_process\", \"is_physics_processing\", \"set_process_input\", \"is_processing_input\", \"set_process_unhandled_input\", \"is_processing_unhandled_input\", \"set_process_unhandled_key_input\", \"is_processing_unhandled_key_input\", \"set_process_shortcut_input\", \"is_processing_shortcut_input\", \"set_process_internal\", \"is_processing_internal\", \"set_physics_process_internal\", \"is_physics_processing_internal\", \"get_path_to\", \"get_tree_string\", \"get_tree_string_pretty\", \"print_tree\", \"print_tree_pretty\", \"duplicate\", \"is_inside_tree\", \"is_ancestor_of\", \"remove_child\", \"add_child\", \"add_sibling\", \"is_in_group\", \"add_to_group\", \"remove_from_group\", \"get_groups\", \"get_script\", \"set_script\", \"get\", \"set\", \"get_meta\", \"set_meta\", \"has_meta\", \"remove_meta\", \"get_meta_list\", \"add_user_signal\", \"remove_user_signal\", \"has_user_signal\", \"has_signal\", \"connect\", \"disconnect\", \"is_connected\", \"emit_signal\", \"get_signal_connection_list\", \"get_node\", \"get_node_or_null\", \"has_node\", \"get_path\", \"free\", \"queue_free\", \"has_method\"].includes(method); }",
        "}",
        "",
      ]
    : [];
  const resourceLoaderLoadHelper = sets.resourceLoaderLoadHelper
    ? [
        ...(sets.resourceLoaderHelper
          ? []
          : [
              "function $gdResourceLoaderPathExtension(path: string): string {",
              "  const $slash = path.lastIndexOf(\"/\");",
              "  const $dot = path.lastIndexOf(\".\");",
              "  if ($dot <= $slash + 1) return \"\";",
              "  return path.slice($dot + 1).toLowerCase();",
              "}",
            ]),
        "let $gdResourceLoaderCacheHost: Host | null = null;",
        "let $gdResourceLoaderCache = new Map<string, Variant>();",
        "function $gdResourceLoaderCacheReset(host: Host): void {",
        "  if ($gdResourceLoaderCacheHost !== host) {",
        "    $gdResourceLoaderCacheHost = host;",
        "    $gdResourceLoaderCache = new Map<string, Variant>();",
        ...(sets.resourceLoaderThreadHelper
          ? [
              "    $gdResourceLoaderThreadRequests = new Map<string, { status: number; progress: number; cacheMode: number; typeHint: string }>();",
            ]
          : []),
        "  }",
        "}",
        "function $gdResourceLoaderResolvePath(host: Host, path: string): string {",
        "  return path.startsWith(\"uid://\") ? $gdResourceUidResolve(host, path) : path;",
        "}",
        ...(sets.resourceLoaderHelper
          ? [
              "function $gdResourceLoaderHasCached(host: Host, path: string): boolean {",
              "  $gdResourceLoaderCacheReset(host);",
              "  return $gdResourceLoaderCache.has($gdResourceLoaderResolvePath(host, path));",
              "}",
              "function $gdResourceLoaderGetCached(host: Host, path: string): Variant {",
              "  $gdResourceLoaderCacheReset(host);",
              "  const $value = $gdResourceLoaderCache.get($gdResourceLoaderResolvePath(host, path));",
              "  if ($value !== undefined) return $value;",
              "  return ({ kind: \"json\", printValue: \"<Object#null>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $scriptNull: true } as never as Variant);",
              "}",
            ]
          : []),
        "function $gdResourceLoaderLoadDependency(host: Host, path: string, typeHint: string): Variant {",
        "  const $resolved = $gdResourceLoaderResolvePath(host, path);",
        "  if ($resolved === \"\") return variantNull();",
        "  $gdResourceLoaderCacheReset(host);",
        "  const $cached = $gdResourceLoaderCache.get($resolved);",
        "  if ($cached !== undefined) return $cached;",
        "  return $gdResourceLoaderLoad(host, $resolved, typeHint, 1);",
        "}",
        "function $gdResourceLoaderTextSplit(raw: string): string[] {",
        "  const $parts: string[] = [];",
        "  const $text = raw.trim();",
        "  if ($text === \"\") return $parts;",
        "  let $depth = 0;",
        "  let $quote = false;",
        "  let $escaped = false;",
        "  let $start = 0;",
        "  for (let $i = 0; $i < $text.length; $i += 1) {",
        "    const $ch = $text.charAt($i);",
        "    if ($quote) {",
        "      if ($escaped) $escaped = false;",
        "      else if ($ch === \"\\\\\") $escaped = true;",
        "      else if ($ch === \"\\\"\") $quote = false;",
        "      continue;",
        "    }",
        "    if ($ch === \"\\\"\") { $quote = true; continue; }",
        "    if ($ch === \"[\" || $ch === \"{\" || $ch === \"(\") $depth += 1;",
        "    else if ($ch === \"]\" || $ch === \"}\" || $ch === \")\") $depth -= 1;",
        "    else if ($ch === \",\" && $depth === 0) { $parts.push($text.slice($start, $i).trim()); $start = $i + 1; }",
        "  }",
        "  $parts.push($text.slice($start).trim());",
        "  return $parts;",
        "}",
        "function $gdResourceLoaderTextPair(raw: string): { key: string; value: string } {",
        "  const $text = raw.trim();",
        "  let $depth = 0;",
        "  let $quote = false;",
        "  let $escaped = false;",
        "  for (let $i = 0; $i < $text.length; $i += 1) {",
        "    const $ch = $text.charAt($i);",
        "    if ($quote) {",
        "      if ($escaped) $escaped = false;",
        "      else if ($ch === \"\\\\\") $escaped = true;",
        "      else if ($ch === \"\\\"\") $quote = false;",
        "      continue;",
        "    }",
        "    if ($ch === \"\\\"\") { $quote = true; continue; }",
        "    if ($ch === \"[\" || $ch === \"{\" || $ch === \"(\") $depth += 1;",
        "    else if ($ch === \"]\" || $ch === \"}\" || $ch === \")\") $depth -= 1;",
        "    else if ($ch === \":\" && $depth === 0) return { key: $text.slice(0, $i).trim(), value: $text.slice($i + 1).trim() };",
        "  }",
        "  return { key: $text, value: \"\" };",
        "}",
        "function $gdResourceLoaderTextNumbers(text: string): number[] {",
        "  return $gdResourceLoaderTextSplit(text).map((item) => Number(item));",
        "}",
        "function $gdResourceLoaderTextBalance(text: string): number {",
        "  let $depth = 0;",
        "  let $quote = false;",
        "  let $escaped = false;",
        "  for (let $i = 0; $i < text.length; $i += 1) {",
        "    const $ch = text.charAt($i);",
        "    if ($quote) {",
        "      if ($escaped) $escaped = false;",
        "      else if ($ch === \"\\\\\") $escaped = true;",
        "      else if ($ch === \"\\\"\") $quote = false;",
        "      continue;",
        "    }",
        "    if ($ch === \"\\\"\") { $quote = true; continue; }",
        "    if ($ch === \"[\" || $ch === \"{\" || $ch === \"(\") $depth += 1;",
        "    else if ($ch === \"]\" || $ch === \"}\" || $ch === \")\") $depth -= 1;",
        "  }",
        "  return $depth;",
        "}",
        "function $gdResourceLoaderTextTypingSpec(typeName: string): string {",
        "  if (typeName === \"int\" || typeName === \"float\" || typeName === \"String\" || typeName === \"bool\" || typeName === \"StringName\" || typeName === \"NodePath\" || typeName === \"Callable\" || typeName === \"Signal\" || typeName === \"RID\") return typeName;",
        "  const $math: Record<string, string> = { Vector2: \"vector2\", Vector2i: \"vector2i\", Rect2: \"rect2\", Rect2i: \"rect2i\", Vector3: \"vector3\", Vector3i: \"vector3i\", Transform2D: \"transform2d\", Vector4: \"vector4\", Vector4i: \"vector4i\", Plane: \"plane\", Quaternion: \"quaternion\", AABB: \"aabb\", Basis: \"basis\", Transform3D: \"transform3d\", Projection: \"projection\", Color: \"color\" };",
        "  const $mathKind = $math[typeName];",
        "  if ($mathKind !== undefined) return \"math:\" + $mathKind;",
        "  const $packed: Record<string, string> = { PackedByteArray: \"byte\", PackedInt32Array: \"int32\", PackedInt64Array: \"int64\", PackedFloat32Array: \"float32\", PackedFloat64Array: \"float64\", PackedStringArray: \"string\", PackedVector2Array: \"vector2\", PackedVector3Array: \"vector3\", PackedVector4Array: \"vector4\", PackedColorArray: \"color\" };",
        "  const $packedKind = $packed[typeName];",
        "  if ($packedKind !== undefined) return \"packed:\" + $packedKind;",
        "  if (typeName === \"\" || typeName === \"Variant\") return \"\";",
        "  return \"class:\" + typeName;",
        "}",
        "function $gdResourceLoaderTextCoerce(value: Variant, typeName: string): object | number | string | boolean | null {",
        "  const $meta = value as never as { kind?: string; value?: object | number | string | boolean | null };",
        "  if (typeName === \"int\") return Math.trunc(Number($meta.value ?? 0));",
        "  if (typeName === \"float\") return Number($meta.value ?? 0);",
        "  if (typeName === \"String\" || typeName === \"StringName\" || typeName === \"NodePath\") return $meta.value === undefined || $meta.value === null ? \"\" : String($meta.value);",
        "  if (typeName === \"bool\") return Boolean($meta.value);",
        "  return value as never as object | number | string | boolean | null;",
        "}",
        "function $gdResourceLoaderTextValue(raw: string): Variant {",
        "  const $text = raw.trim();",
        "  if ($text === \"null\") return variantNull();",
        "  if ($text === \"true\") return variantBool(true);",
        "  if ($text === \"false\") return variantBool(false);",
        "  if ($text.startsWith(\"&\\\"\") && $text.endsWith(\"\\\"\") && $text.length >= 3) return ({ kind: \"string\", value: $text.slice(2, -1), $stringKind: \"stringName\" } as never as Variant);",
        "  if ($text.startsWith(\"\\\"\") && $text.endsWith(\"\\\"\") && $text.length >= 2) return variantString($text.slice(1, -1).split(\"\\\\\\\"\").join(\"\\\"\").split(\"\\\\\\\\\").join(\"\\\\\"));",
        "  if ($text.startsWith(\"NodePath(\\\"\") && $text.endsWith(\"\\\")\")) return ({ kind: \"string\", value: $text.slice(10, -2), $stringKind: \"nodePath\" } as never as Variant);",
        "  if ($text.startsWith(\"Vector2(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextSplit($text.slice(8, -1)); return ({ kind: \"vector2\", value: new GdVector2(Number($args[0] ?? 0), Number($args[1] ?? 0)) } as never as Variant); }",
        "  if ($text.startsWith(\"Vector2i(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextSplit($text.slice(9, -1)); return ({ kind: \"vector2i\", value: new GdVector2i(Number($args[0] ?? 0), Number($args[1] ?? 0)) } as never as Variant); }",
        "  if ($text.startsWith(\"Vector3(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextSplit($text.slice(8, -1)); return ({ kind: \"vector3\", value: new GdVector3(Number($args[0] ?? 0), Number($args[1] ?? 0), Number($args[2] ?? 0)) } as never as Variant); }",
        "  if ($text.startsWith(\"Vector3i(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextSplit($text.slice(9, -1)); return ({ kind: \"vector3i\", value: new GdVector3i(Number($args[0] ?? 0), Number($args[1] ?? 0), Number($args[2] ?? 0)) } as never as Variant); }",
        "  if ($text.startsWith(\"Color(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextSplit($text.slice(6, -1)); return ({ kind: \"color\", value: new GdColor(Number($args[0] ?? 0), Number($args[1] ?? 0), Number($args[2] ?? 0), Number($args[3] ?? 1)) } as never as Variant); }",
        "  if ($text.startsWith(\"Vector4(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(8, -1)); return ({ kind: \"vector4\", value: new GdVector4($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0) } as never as Variant); }",
        "  if ($text.startsWith(\"Vector4i(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(9, -1)); return ({ kind: \"vector4i\", value: new GdVector4i($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0) } as never as Variant); }",
        "  if ($text.startsWith(\"Rect2(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(6, -1)); return ({ kind: \"rect2\", value: new GdRect2($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0) } as never as Variant); }",
        "  if ($text.startsWith(\"Rect2i(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(7, -1)); return ({ kind: \"rect2i\", value: new GdRect2i($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0) } as never as Variant); }",
        "  if ($text.startsWith(\"Plane(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(6, -1)); return ({ kind: \"plane\", value: new GdPlane($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0) } as never as Variant); }",
        "  if ($text.startsWith(\"Quaternion(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(11, -1)); return ({ kind: \"quaternion\", value: new GdQuaternion($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 1) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedByteArray(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(16, -1)); return ({ kind: \"packed\", packedKind: \"byte\", value: new GdPackedByteArray($args) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedInt32Array(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(17, -1)); return ({ kind: \"packed\", packedKind: \"int32\", value: new GdPackedInt32Array($args) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedInt64Array(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(17, -1)); return ({ kind: \"packed\", packedKind: \"int64\", value: new GdPackedInt64Array($args) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedFloat32Array(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(19, -1)); return ({ kind: \"packed\", packedKind: \"float32\", value: new GdPackedFloat32Array($args) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedFloat64Array(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(19, -1)); return ({ kind: \"packed\", packedKind: \"float64\", value: new GdPackedFloat64Array($args) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedStringArray(\") && $text.endsWith(\")\")) { const $items: string[] = []; for (const $part of $gdResourceLoaderTextSplit($text.slice(18, -1))) { const $item = $part.trim(); if ($item === \"\") continue; $items.push($item.startsWith(\"\\\"\") && $item.endsWith(\"\\\"\") ? $item.slice(1, -1).split(\"\\\\\\\"\").join(\"\\\"\").split(\"\\\\\\\\\").join(\"\\\\\") : $item); } return ({ kind: \"packed\", packedKind: \"string\", value: new GdPackedStringArray($items) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedVector2Array(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(19, -1)); const $items: GdVector2[] = []; for (let $i = 0; $i + 1 < $args.length; $i += 2) $items.push(new GdVector2($args[$i] ?? 0, $args[$i + 1] ?? 0)); return ({ kind: \"packed\", packedKind: \"vector2\", value: new GdPackedVector2Array($items) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedVector3Array(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(19, -1)); const $items: GdVector3[] = []; for (let $i = 0; $i + 2 < $args.length; $i += 3) $items.push(new GdVector3($args[$i] ?? 0, $args[$i + 1] ?? 0, $args[$i + 2] ?? 0)); return ({ kind: \"packed\", packedKind: \"vector3\", value: new GdPackedVector3Array($items) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedVector4Array(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(19, -1)); const $items: GdVector4[] = []; for (let $i = 0; $i + 3 < $args.length; $i += 4) $items.push(new GdVector4($args[$i] ?? 0, $args[$i + 1] ?? 0, $args[$i + 2] ?? 0, $args[$i + 3] ?? 0)); return ({ kind: \"packed\", packedKind: \"vector4\", value: new GdPackedVector4Array($items) } as never as Variant); }",
        "  if ($text.startsWith(\"PackedColorArray(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(17, -1)); const $items: GdColor[] = []; for (let $i = 0; $i + 3 < $args.length; $i += 4) $items.push(new GdColor($args[$i] ?? 0, $args[$i + 1] ?? 0, $args[$i + 2] ?? 0, $args[$i + 3] ?? 1)); return ({ kind: \"packed\", packedKind: \"color\", value: new GdPackedColorArray($items) } as never as Variant); }",
        "  if ($text.startsWith(\"Transform2D(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(12, -1)); const $value = new $GdTransform2D(new GdVector2($args[0] ?? 0, $args[1] ?? 0), new GdVector2($args[2] ?? 0, $args[3] ?? 0), new GdVector2($args[4] ?? 0, $args[5] ?? 0)); return ({ kind: \"json\", printValue: $value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"transform2d\", $typeCode: 11, $transform2d: $value } as never as Variant); }",
        "  if ($text.startsWith(\"Transform3D(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(12, -1)); const $value = new $GdTransform3D(new $GdBasis(new GdVector3($args[0] ?? 0, $args[3] ?? 0, $args[6] ?? 0), new GdVector3($args[1] ?? 0, $args[4] ?? 0, $args[7] ?? 0), new GdVector3($args[2] ?? 0, $args[5] ?? 0, $args[8] ?? 0)), new GdVector3($args[9] ?? 0, $args[10] ?? 0, $args[11] ?? 0)); return ({ kind: \"json\", printValue: $value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"transform3d\", $typeCode: 18, $mathValue: $value } as never as Variant); }",
        "  if ($text.startsWith(\"Basis(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(6, -1)); const $value = new $GdBasis(new GdVector3($args[0] ?? 0, $args[3] ?? 0, $args[6] ?? 0), new GdVector3($args[1] ?? 0, $args[4] ?? 0, $args[7] ?? 0), new GdVector3($args[2] ?? 0, $args[5] ?? 0, $args[8] ?? 0)); return ({ kind: \"json\", printValue: $value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"basis\", $typeCode: 17, $mathValue: $value } as never as Variant); }",
        "  if ($text.startsWith(\"AABB(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(5, -1)); const $value = new $GdAABB(new GdVector3($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0), new GdVector3($args[3] ?? 0, $args[4] ?? 0, $args[5] ?? 0)); return ({ kind: \"json\", printValue: $value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"aabb\", $typeCode: 16, $mathValue: $value } as never as Variant); }",
        "  if ($text.startsWith(\"Projection(\") && $text.endsWith(\")\")) { const $args = $gdResourceLoaderTextNumbers($text.slice(11, -1)); const $value = new $GdProjection(new GdVector4($args[0] ?? 0, $args[1] ?? 0, $args[2] ?? 0, $args[3] ?? 0), new GdVector4($args[4] ?? 0, $args[5] ?? 0, $args[6] ?? 0, $args[7] ?? 0), new GdVector4($args[8] ?? 0, $args[9] ?? 0, $args[10] ?? 0, $args[11] ?? 0), new GdVector4($args[12] ?? 0, $args[13] ?? 0, $args[14] ?? 0, $args[15] ?? 0)); return ({ kind: \"json\", printValue: $value.toPrintString(), jsonValue: \"null\", rawValue: null, $variantType: \"projection\", $typeCode: 19, $mathValue: $value } as never as Variant); }",
        "  if ($text.startsWith(\"Array[\") && $text.endsWith(\")\")) {",
        "    const $openPos = $text.indexOf(\"](\");",
        "    if ($openPos > 6) {",
        "      const $typeName = $text.slice(6, $openPos).trim();",
        "      const $parsed = $gdResourceLoaderTextValue($text.slice($openPos + 2, -1).trim());",
        "      const $parsedMeta = $parsed as never as { kind?: string; value?: GdArray };",
        "      if ($parsedMeta.kind === \"array\" && $parsedMeta.value instanceof GdArray) {",
        "        const $primitive = $typeName === \"int\" || $typeName === \"float\" || $typeName === \"String\" || $typeName === \"bool\";",
        "        const $items = $parsedMeta.value.values().map((item) => $gdResourceLoaderTextCoerce(item as never, $typeName));",
        "        const $typed = new GdArray($items as never, $primitive ? $typeName : \"Variant\");",
        "        const $spec = $gdResourceLoaderTextTypingSpec($typeName);",
        "        if ($spec !== \"\") ($typed as never as { $elementTyping?: string }).$elementTyping = $spec;",
        "        return ({ kind: \"array\", value: $typed } as never as Variant);",
        "      }",
        "    }",
        "  }",
        "  if ($text.startsWith(\"Dictionary[\") && $text.endsWith(\")\")) {",
        "    const $openPos = $text.indexOf(\"](\");",
        "    if ($openPos > 11) {",
        "      const $types = $text.slice(11, $openPos).split(\",\").map((part) => part.trim());",
        "      const $keyType = $types[0] ?? \"Variant\";",
        "      const $valueType = $types[1] ?? \"Variant\";",
        "      const $inner = $text.slice($openPos + 2, -1).trim();",
        "      if ($inner.startsWith(\"{\") && $inner.endsWith(\"}\")) {",
        "        const $entries: [string | number, object | number | string | boolean | null][] = [];",
        "        for (const $part of $gdResourceLoaderTextSplit($inner.slice(1, -1))) {",
        "          if ($part.trim() === \"\") continue;",
        "          const $pair = $gdResourceLoaderTextPair($part);",
        "          const $convertedKey = $gdResourceLoaderTextCoerce($gdResourceLoaderTextValue($pair.key), $keyType);",
        "          const $key: string | number = typeof $convertedKey === \"string\" ? $convertedKey : Number($convertedKey ?? 0);",
        "          $entries.push([$key, $gdResourceLoaderTextCoerce($gdResourceLoaderTextValue($pair.value), $valueType)]);",
        "        }",
        "        const $valueKind = $valueType === \"int\" || $valueType === \"float\" || $valueType === \"String\" || $valueType === \"bool\" ? $valueType : \"Variant\";",
        "        const $dict = new GdDict($entries as never, $valueKind);",
        "        const $keySpec = $gdResourceLoaderTextTypingSpec($keyType);",
        "        const $valueSpec = $gdResourceLoaderTextTypingSpec($valueType);",
        "        if ($keySpec !== \"\") ($dict as never as { $keyTyping?: string }).$keyTyping = $keySpec;",
        "        if ($valueSpec !== \"\") ($dict as never as { $valueTyping?: string }).$valueTyping = $valueSpec;",
        "        return ({ kind: \"dict\", value: $dict } as never as Variant);",
        "      }",
        "    }",
        "  }",
        "  if ($text.startsWith(\"[\") && $text.endsWith(\"]\")) { const $values: Variant[] = []; for (const $part of $gdResourceLoaderTextSplit($text.slice(1, -1))) $values.push($gdResourceLoaderTextValue($part)); return ({ kind: \"array\", value: new GdArray($values, \"Variant\") } as never as Variant); }",
        "  if ($text.startsWith(\"{\") && $text.endsWith(\"}\")) {",
        "    const $entries: [string | number, Variant][] = [];",
        "    for (const $part of $gdResourceLoaderTextSplit($text.slice(1, -1))) {",
        "      const $pair = $gdResourceLoaderTextPair($part);",
        "      let $key: string | number = $pair.key;",
        "      if ($pair.key.startsWith(\"\\\"\") && $pair.key.endsWith(\"\\\"\") && $pair.key.length >= 2) $key = $pair.key.slice(1, -1);",
        "      else { const $keyNumber = Number($pair.key); if (!Number.isNaN($keyNumber)) $key = $keyNumber; }",
        "      $entries.push([$key, $gdResourceLoaderTextValue($pair.value)]);",
        "    }",
        "    return ({ kind: \"dict\", value: new GdDict($entries, \"Variant\") } as never as Variant);",
        "  }",
        "  const $number = Number($text);",
        "  if (!Number.isNaN($number)) {",
        "    if ($text.includes(\".\") || $text.includes(\"e\") || $text.includes(\"E\")) return variantFloat($number);",
        "    return variantInt(Math.trunc($number));",
        "  }",
        "  return variantString($text);",
        "}",
        "function $gdResourceLoaderValueType(value: object | number | string | boolean | null | undefined): number {",
        "  if (value === null || value === undefined) return 0;",
        "  if (typeof value === \"number\") return Number.isInteger(value) ? 2 : 3;",
        "  if (typeof value === \"boolean\") return 1;",
        "  if (typeof value === \"string\") return 4;",
        "  const $meta = value as never as { kind?: string; $variantType?: string; $stringKind?: string; packedKind?: string };",
        "  if ($meta.kind === \"int\") return 2;",
        "  if ($meta.kind === \"float\") return 3;",
        "  if ($meta.kind === \"bool\") return 1;",
        "  if ($meta.kind === \"null\") return 0;",
        "  if ($meta.kind === \"string\") { if ($meta.$stringKind === \"stringName\") return 21; if ($meta.$stringKind === \"nodePath\") return 22; return 4; }",
        "  if ($meta.kind === \"vector2\") return 5;",
        "  if ($meta.kind === \"vector2i\") return 6;",
        "  if ($meta.kind === \"vector3\") return 9;",
        "  if ($meta.kind === \"vector3i\") return 10;",
        "  if ($meta.kind === \"vector4\") return 12;",
        "  if ($meta.kind === \"vector4i\") return 13;",
        "  if ($meta.kind === \"color\") return 20;",
        "  if ($meta.kind === \"array\") return 28;",
        "  if ($meta.kind === \"dict\") return 27;",
        "  if ($meta.kind === \"packed\") { if ($meta.packedKind === \"byte\") return 29; if ($meta.packedKind === \"int32\") return 30; if ($meta.packedKind === \"int64\") return 31; if ($meta.packedKind === \"float32\") return 32; if ($meta.packedKind === \"float64\") return 33; if ($meta.packedKind === \"string\") return 34; if ($meta.packedKind === \"vector2\") return 35; if ($meta.packedKind === \"vector3\") return 36; if ($meta.packedKind === \"color\") return 37; if ($meta.packedKind === \"vector4\") return 38; }",
        "  if ($meta.$variantType === \"transform2d\") return 11;",
        "  if ($meta.$variantType === \"transform3d\") return 18;",
        "  if ($meta.$variantType === \"basis\") return 17;",
        "  if ($meta.$variantType === \"aabb\") return 16;",
        "  if ($meta.$variantType === \"projection\") return 19;",
        "  if ($meta.kind === \"json\" || $meta.$variantType !== undefined) return 24;",
        "  return 0;",
        "}",
        "function $gdResourceLoaderPropEntry(name: string, className: string, typeCode: number, hint: number, hintString: string, usage: number): Variant {",
        "  return ({ kind: \"dict\", value: new GdDict([",
        "    [\"name\", variantString(name)],",
        "    [\"class_name\", variantString(className)],",
        "    [\"type\", variantInt(typeCode)],",
        "    [\"hint\", variantInt(hint)],",
        "    [\"hint_string\", variantString(hintString)],",
        "    [\"usage\", variantInt(usage)]",
        "  ], \"Variant\") } as never as Variant);",
        "}",
        "function $gdResourceLoaderTextAttribute(line: string, key: string): string {",
        "  const $needle = key + \"=\\\"\";",
        "  const $start = line.indexOf($needle);",
        "  if ($start < 0) return \"\";",
        "  const $valueStart = $start + $needle.length;",
        "  const $end = line.indexOf(\"\\\"\", $valueStart);",
        "  if ($end < 0) return \"\";",
        "  return line.slice($valueStart, $end);",
        "}",
        "function $gdResourceLoaderTextPlainAttribute(line: string, key: string): string {",
        "  const $needle = key + \"=\";",
        "  const $start = line.indexOf($needle);",
        "  if ($start < 0) return \"\";",
        "  const $rest = line.slice($start + $needle.length);",
        "  let $end = 0;",
        "  while ($end < $rest.length && $rest.charAt($end) !== \" \" && $rest.charAt($end) !== \"]\") $end += 1;",
        "  return $rest.slice(0, $end);",
        "}",
        "function $gdResourceLoaderTextResource(path: string, extension: string, classNameOverride: string = \"\"): Variant {",
        "  const $resource: { [key: string]: object | number | string | boolean | null | undefined; resource_path: string; resource_name: string; resource_local_to_scene: boolean; resource_scene_unique_id: string } = { resource_path: path, resource_name: \"\", resource_local_to_scene: false, resource_scene_unique_id: \"\" };",
        "  const $propertyKeys: string[] = [];",
        "  const $meta: Record<string, object | number | string | boolean | null | undefined> = {};",
        "  let $script: object | number | string | boolean | null | undefined = undefined;",
        "  let $scriptPath = \"\";",
        "  let $resourcePath = path;",
        "  const $pathIds = new Map<string, string>();",
        "  let $uniqueCounter = 1;",
        "  const $extResources = new Map<string, Variant>();",
        "  const $subResources = new Map<string, Variant>();",
        "  let $sceneNodes: { name: string; type: string; parent: string; groups: string[]; props: [string, Variant][]; instance: Variant; instancePath: string }[] = [];",
        "  let $sceneConnections: { signal: string; from: string; to: string; method: string; flags: number; binds: Variant; unbinds: number }[] = [];",
        "  const $className = classNameOverride !== \"\" ? classNameOverride : extension === \"tscn\" ? \"PackedScene\" : \"Resource\";",
        "  const $methods = $resource as never as {",
        "    get_class: (host: Host) => string;",
        "    get_path: (host: Host) => string;",
        "    get_name: (host: Host) => object | number | string | boolean | null | undefined;",
        "    set_name: (host: Host, name: string) => void;",
        "    get_scene_unique_id: (host: Host) => object | number | string | boolean | null | undefined;",
        "    set_scene_unique_id: (host: Host, id: string) => void;",
        "    is_local_to_scene: (host: Host) => boolean;",
        "    set_local_to_scene: (host: Host, enable: boolean) => void;",
        "    is_built_in: (host: Host) => boolean;",
        "    take_over_path: (host: Host, path: string) => void;",
        "    set_path: (host: Host, path: string) => void;",
        "    set_path_cache: (host: Host, path: string) => void;",
        "    generate_scene_unique_id: (host: Host) => string;",
        "    get_id_for_path: (host: Host, path: string) => string;",
        "    set_id_for_path: (host: Host, path: string, id: string) => void;",
        "    get_local_scene: (host: Host) => Variant;",
        "    setup_local_to_scene: (host: Host) => void;",
        "    get_rid: (host: Host) => Variant;",
        "    emit_changed: (host: Host) => void;",
        "    reset_state: (host: Host) => void;",
        "    get_property_list: (host: Host) => GdArray;",
        "    property_can_revert: (host: Host, name: string) => boolean;",
        "    property_get_revert: (host: Host, name: string) => Variant;",
        "    duplicate: (host: Host, deep?: boolean) => Variant;",
        "    duplicate_deep: (host: Host, mode?: number) => Variant;",
        "    duplicate_state: (host: Host, mode: number, seen: Map<object, Variant>) => Variant;",
        "    set_script_ref: (host: Host, value: object | number | string | boolean | null | undefined, scriptPath: string) => void;",
        "    get: (host: Host, name: string, fallback?: object | number | string | boolean | null) => object | number | string | boolean | null;",
        "    set: (host: Host, name: string, value: object | number | string | boolean | null) => void;",
        "    has_method: (host: Host, name: string) => boolean;",
        "    get_script: (host: Host) => object | number | string | boolean | null | undefined;",
        "    get_meta: (host: Host, name: string, fallback?: object | number | string | boolean | null) => object | number | string | boolean | null;",
        "    set_meta: (host: Host, name: string, value: object | number | string | boolean | null) => void;",
        "    has_meta: (host: Host, name: string) => boolean;",
        "    remove_meta: (host: Host, name: string) => void;",
        "    get_meta_list: (host: Host) => GdArray;",
        "    can_instantiate: (host: Host) => boolean;",
        "    get_state: (host: Host) => Variant;",
        "    instantiate: (host: Host, editState?: number) => Variant;",
        "    pack: (host: Host, node: $GdSceneNode | null) => number;",
        "    parse: (host: Host, text: string, keepText?: boolean, sharedExt?: Map<string, Variant>, sharedSub?: Map<string, Variant>) => number;",
        "  };",
        "  $methods.get_class = (_host: Host): string => $className;",
        "  $methods.get_path = (_host: Host): string => $resourcePath;",
        "  $methods.get_name = (_host: Host): object | number | string | boolean | null | undefined => $resource.resource_name;",
        "  $methods.set_name = (_host: Host, name: string): void => { $resource.resource_name = name; };",
        "  $methods.get_scene_unique_id = (_host: Host): object | number | string | boolean | null | undefined => $resource.resource_scene_unique_id;",
        "  $methods.set_scene_unique_id = (_host: Host, id: string): void => { $resource.resource_scene_unique_id = id; };",
        "  $methods.is_local_to_scene = (_host: Host): boolean => { const $raw = $resource.resource_local_to_scene; if (typeof $raw === \"object\" && $raw !== null) { const $value = ($raw as never as { value?: object | number | string | boolean | null }).value; return Boolean($value); } return Boolean($raw); };",
        "  $methods.set_local_to_scene = (_host: Host, enable: boolean): void => { ($resource as never as { [key: string]: object | number | string | boolean | null | undefined })[\"resource_local_to_scene\"] = enable; };",
        "  $methods.is_built_in = (_host: Host): boolean => $resourcePath.includes(\"::\");",
        "  $methods.take_over_path = (_host: Host, nextPath: string): void => { $resourcePath = nextPath; ($resource as never as { [key: string]: object | number | string | boolean | null | undefined })[\"resource_path\"] = nextPath; };",
        "  $methods.set_path = (_host: Host, nextPath: string): void => { $resourcePath = nextPath; ($resource as never as { [key: string]: object | number | string | boolean | null | undefined })[\"resource_path\"] = nextPath; };",
        "  $methods.set_path_cache = (_host: Host, nextPath: string): void => { $resourcePath = nextPath; ($resource as never as { [key: string]: object | number | string | boolean | null | undefined })[\"resource_path\"] = nextPath; };",
        "  $methods.generate_scene_unique_id = (_host: Host): string => { const $id = \"uid\" + String($uniqueCounter); $uniqueCounter += 1; return $id; };",
        "  $methods.get_id_for_path = (_host: Host, pathKey: string): string => $pathIds.get(pathKey) ?? \"\";",
        "  $methods.set_id_for_path = (_host: Host, pathKey: string, id: string): void => { $pathIds.set(pathKey, id); };",
        "  $methods.get_local_scene = (_host: Host): Variant => variantNull();",
        "  $methods.setup_local_to_scene = (_host: Host): void => {};",
        "  $methods.get_rid = (_host: Host): Variant => ({ kind: \"json\", printValue: \"<RID#0>\", jsonValue: \"null\", rawValue: null, $variantType: \"rid\", $typeCode: 23, $rid: 0 } as never as Variant);",
        "  $methods.emit_changed = (_host: Host): void => {};",
        "  $methods.reset_state = (_host: Host): void => {};",
        "  $methods.get_property_list = (_host: Host): GdArray => {",
        "    const $list: Variant[] = [",
        "      $gdResourceLoaderPropEntry(\"RefCounted\", \"\", 0, 0, \"RefCounted\", 128),",
        "      $gdResourceLoaderPropEntry(\"Resource\", \"\", 0, 0, \"Resource\", 128),",
        "      $gdResourceLoaderPropEntry(\"Resource\", \"\", 0, 0, \"resource_\", 64),",
        "      $gdResourceLoaderPropEntry(\"resource_local_to_scene\", \"\", 1, 0, \"\", 6),",
        "      $gdResourceLoaderPropEntry(\"resource_path\", \"\", 4, 0, \"\", 4),",
        "      $gdResourceLoaderPropEntry(\"resource_name\", \"\", 4, 0, \"\", 6),",
        "      $gdResourceLoaderPropEntry(\"resource_scene_unique_id\", \"\", 4, 0, \"\", 0)",
        "    ];",
        "    if ($scriptPath !== \"\") {",
        "      $list.push($gdResourceLoaderPropEntry(\"script\", \"Script\", 24, 17, \"Script\", 1048582));",
        "      const $slash = $scriptPath.lastIndexOf(\"/\");",
        "      const $scriptName = $slash >= 0 ? $scriptPath.slice($slash + 1) : $scriptPath;",
        "      $list.push($gdResourceLoaderPropEntry($scriptName, \"\", 0, 0, $scriptPath, 128));",
        "    }",
        "    const $source = $resource as never as { [key: string]: object | number | string | boolean | null | undefined };",
        "    for (const $key of $propertyKeys) {",
        "      if ($key === \"resource_name\" || $key === \"resource_local_to_scene\" || $key === \"resource_path\" || $key === \"resource_scene_unique_id\" || $key === \"script\") continue;",
        "      $list.push($gdResourceLoaderPropEntry($key, \"\", $gdResourceLoaderValueType($source[$key]), 0, \"\", 4102));",
        "    }",
        "    for (const $key of Object.keys($meta)) $list.push($gdResourceLoaderPropEntry(\"metadata/\" + $key, \"\", $gdResourceLoaderValueType($meta[$key]), 0, \"\", 6));",
        "    return new GdArray($list, \"Variant\");",
        "  };",
        "  $methods.property_can_revert = (_host: Host, name: string): boolean => { void name; return false; };",
        "  $methods.property_get_revert = (_host: Host, name: string): Variant => { void name; return variantNull(); };",
        "  $methods.get_script = (_host: Host): object | number | string | boolean | null | undefined => $script;",
        "  $methods.set_script_ref = (_host: Host, value: object | number | string | boolean | null | undefined, scriptPath: string): void => { $script = value; $scriptPath = scriptPath; };",
        "  $methods.duplicate_state = (host: Host, mode: number, seen: Map<object, Variant>): Variant => {",
        "    const $selfKey = $resource as never as object;",
        "    const $existing = seen.get($selfKey);",
        "    if ($existing !== undefined) return $existing;",
        "    const $copy = $gdResourceLoaderTextResource(\"\", \"tres\", $className);",
        "    seen.set($selfKey, $copy);",
        "    const $copyObject = ($copy as never as { $object?: { set: (host: Host, name: string, value: object | number | string | boolean | null | undefined) => void; set_meta: (host: Host, name: string, value: object | number | string | boolean | null | undefined) => void; set_script_ref: (host: Host, value: object | number | string | boolean | null | undefined, scriptPath: string) => void } }).$object;",
        "    if ($copyObject === undefined) return $copy;",
        "    const $transform = (value: object | number | string | boolean | null | undefined): object | number | string | boolean | null | undefined => {",
        "      if (value === null || value === undefined || typeof value !== \"object\") return value;",
        "      if (mode < 0) return value;",
        "      if (value instanceof GdArray) return new GdArray(value.values().map((item) => $transform(item as never) as never), value.elementKind);",
        "      if (value instanceof GdDict) {",
        "        const $result = new GdDict(value.keys().map((key) => [key, $transform(value.get(key) as never)] as never), value.valueKind);",
        "        const $sourceMeta = value as never as { $keyTyping?: string; $valueTyping?: string };",
        "        const $targetMeta = $result as never as { $keyTyping?: string; $valueTyping?: string };",
        "        if ($sourceMeta.$keyTyping !== undefined) $targetMeta.$keyTyping = $sourceMeta.$keyTyping;",
        "        if ($sourceMeta.$valueTyping !== undefined) $targetMeta.$valueTyping = $sourceMeta.$valueTyping;",
        "        return $result;",
        "      }",
        "      const $meta = value as never as { kind?: string; packedKind?: string; value?: object | number | string | boolean | null | undefined; $variantType?: string; $object?: object };",
        "      if ($meta.kind === \"array\" && $meta.value instanceof GdArray) return ({ kind: \"array\", value: new GdArray($meta.value.values().map((item) => $transform(item as never) as never), $meta.value.elementKind) } as never as Variant);",
        "      if ($meta.kind === \"dict\" && $meta.value instanceof GdDict) {",
        "        const $dict = $meta.value;",
        "        const $result = new GdDict($dict.keys().map((key) => [key, $transform($dict.get(key) as never)] as never), $dict.valueKind);",
        "        const $sourceMeta = $dict as never as { $keyTyping?: string; $valueTyping?: string };",
        "        const $targetMeta = $result as never as { $keyTyping?: string; $valueTyping?: string };",
        "        if ($sourceMeta.$keyTyping !== undefined) $targetMeta.$keyTyping = $sourceMeta.$keyTyping;",
        "        if ($sourceMeta.$valueTyping !== undefined) $targetMeta.$valueTyping = $sourceMeta.$valueTyping;",
        "        return ({ kind: \"dict\", value: $result } as never as Variant);",
        "      }",
        "      if ($meta.kind === \"packed\" && $meta.value !== null && $meta.value !== undefined && typeof $meta.value === \"object\") {",
        "        const $packedMeta = $meta.value as never as { copy?: () => object };",
        "        if (typeof $packedMeta.copy === \"function\") return ({ kind: \"packed\", packedKind: $meta.packedKind, value: $packedMeta.copy() } as never as Variant);",
        "        return value;",
        "      }",
        "      if ($meta.$variantType === \"object\" && $meta.$object !== undefined) {",
        "        const $objectMeta = $meta.$object as never as { duplicate_state?: (host: Host, mode: number, seen: Map<object, Variant>) => Variant; get_path?: (host: Host) => string };",
        "        if (typeof $objectMeta.duplicate_state === \"function\" && typeof $objectMeta.get_path === \"function\") {",
        "          const $path = $objectMeta.get_path(host);",
        "          if (mode === 2 || (mode === 1 && $path.includes(\"::\"))) return $objectMeta.duplicate_state(host, mode, seen);",
        "          return value;",
        "        }",
        "        return value;",
        "      }",
        "      const $copyable = value as never as { copy?: () => object };",
        "      if (typeof $copyable.copy === \"function\") return $copyable.copy();",
        "      return value;",
        "    };",
        "    $copyObject.set(host, \"resource_name\", $transform($resource.resource_name));",
        "    $copyObject.set(host, \"resource_local_to_scene\", $methods.is_local_to_scene(host));",
        "    const $source = $resource as never as { [key: string]: object | number | string | boolean | null | undefined };",
        "    for (const $key of Object.keys($source)) {",
        "      if ($key === \"resource_name\" || $key === \"resource_local_to_scene\" || $key === \"resource_path\" || $key === \"resource_scene_unique_id\" || $key === \"script\") continue;",
        "      const $value = $source[$key];",
        "      if ($value === undefined || typeof $value === \"function\") continue;",
        "      $copyObject.set(host, $key, $transform($value));",
        "    }",
        "    if ($script !== undefined) { $copyObject.set(host, \"script\", $script); $copyObject.set_script_ref(host, $script, $scriptPath); }",
        "    for (const $key of Object.keys($meta)) {",
        "      const $value = $meta[$key];",
        "      if ($value !== undefined) $copyObject.set_meta(host, $key, $transform($value));",
        "    }",
        "    return $copy;",
        "  };",
        "  $methods.duplicate = (host: Host, deep: boolean = false): Variant => $methods.duplicate_state(host, deep ? 1 : -1, new Map<object, Variant>());",
        "  $methods.duplicate_deep = (host: Host, mode: number = 1): Variant => { const $mode = mode === 0 ? 0 : mode === 2 ? 2 : 1; return $methods.duplicate_state(host, $mode, new Map<object, Variant>()); };",
        "  $methods.get = (_host: Host, name: string, fallback: object | number | string | boolean | null = null): object | number | string | boolean | null => {",
        "    const $value = $resource[name];",
        "    return $value === undefined ? fallback : $value;",
        "  };",
        "  $methods.set = (_host: Host, name: string, value: object | number | string | boolean | null): void => {",
        "    if (name !== \"resource_path\" && !$propertyKeys.includes(name)) $propertyKeys.push(name);",
        "    ($resource as never as { [key: string]: object | number | string | boolean | null | undefined })[name] = value;",
        "  };",
        "  $methods.has_method = (_host: Host, name: string): boolean => [\"get_class\", \"get_path\", \"get_name\", \"set_name\", \"get_scene_unique_id\", \"set_scene_unique_id\", \"is_local_to_scene\", \"set_local_to_scene\", \"is_built_in\", \"take_over_path\", \"set_path\", \"set_path_cache\", \"generate_scene_unique_id\", \"get_id_for_path\", \"set_id_for_path\", \"get_local_scene\", \"setup_local_to_scene\", \"get_rid\", \"emit_changed\", \"reset_state\", \"get_property_list\", \"property_can_revert\", \"property_get_revert\", \"can_instantiate\", \"get_state\", \"instantiate\", \"pack\", \"duplicate\", \"duplicate_deep\", \"get\", \"set\", \"has_method\", \"get_script\", \"get_meta\", \"set_meta\", \"has_meta\", \"remove_meta\", \"get_meta_list\"].includes(name);",
        "  $methods.get_meta = (_host: Host, name: string, fallback: object | number | string | boolean | null = null): object | number | string | boolean | null => {",
        "    const $value = $meta[name];",
        "    return $value === undefined ? fallback : $value;",
        "  };",
        "  $methods.set_meta = (_host: Host, name: string, value: object | number | string | boolean | null): void => {",
        "    $meta[name] = value;",
        "  };",
        "  $methods.has_meta = (_host: Host, name: string): boolean => $meta[name] !== undefined;",
        "  $methods.remove_meta = (_host: Host, name: string): void => { delete $meta[name]; };",
        "  $methods.get_meta_list = (_host: Host): GdArray => new GdArray(Object.keys($meta).map((key) => ({ kind: \"string\", value: key, $stringKind: \"stringName\" } as never as Variant)), \"Variant\");",
        "  $methods.parse = (host: Host, text: string, keepText: boolean = false, sharedExt?: Map<string, Variant>, sharedSub?: Map<string, Variant>): number => {",
        "    void keepText;",
        "    const $trimmed = text.trim();",
        "    if (!$trimmed.startsWith(\"[gd_resource\") && !$trimmed.startsWith(\"[gd_scene\")) return 43;",
        "    const $extMap = sharedExt !== undefined ? sharedExt : $extResources;",
        "    const $subMap = sharedSub !== undefined ? sharedSub : $subResources;",
        "    const $target = $resource as never as { [key: string]: object | number | string | boolean | null | undefined };",
        "    for (const $key of $propertyKeys) delete $target[$key];",
        "    $propertyKeys.length = 0;",
        "    $resource.resource_name = \"\";",
        "    $resource.resource_local_to_scene = false;",
        "    $resource.resource_scene_unique_id = \"\";",
        "    $script = undefined;",
        "    $scriptPath = \"\";",
        "    $pathIds.clear();",
        "    $uniqueCounter = 1;",
        "    if (sharedExt === undefined) $extResources.clear();",
        "    if (sharedSub === undefined) $subResources.clear();",
        "    $sceneNodes = [];",
        "    $sceneConnections = [];",
        "    const $lines = text.split(\"\\n\");",
        "    let $inResource = false;",
        "    let $allowCustom = false;",
        "    for (let $index = 0; $index < $lines.length; $index += 1) {",
        "      const $line = ($lines[$index] ?? \"\").trim();",
        "      if ($line.startsWith(\"[ext_resource\")) {",
        "        const $extId = $gdResourceLoaderTextAttribute($line, \"id\");",
        "        const $extPath = $gdResourceLoaderTextAttribute($line, \"path\");",
        "        const $extType = $gdResourceLoaderTextAttribute($line, \"type\");",
        "        const $extUid = $gdResourceLoaderTextAttribute($line, \"uid\");",
        "        if ($extId !== \"\") {",
        "          let $extResolved = $gdResourceLoaderResolvePath(host, $extPath);",
        "          if (($extResolved === \"\" || !host.fs.exists($extResolved)) && $extUid !== \"\") {",
        "            const $uidPath = $gdResourceLoaderResolvePath(host, $extUid);",
        "            if ($uidPath !== \"\") $extResolved = $uidPath;",
        "          }",
        "          if ($extResolved !== \"\" && $extResolved !== path) {",
        "            if ($extType === \"Script\") {",
        "              $extMap.set($extId, $gdResourceLoaderTextResource($extResolved, \"tres\", \"GDScript\"));",
        "            } else {",
        "              let $extValue = $gdResourceLoaderLoadDependency(host, $extResolved, $extType);",
        "              const $extValueMeta = $extValue as never as { $variantType?: string };",
        "              if ($extValueMeta.$variantType !== \"object\") {",
        "                const $fallbackClass = $extType === \"\" ? \"Resource\" : $extType;",
        "                const $extWrapper = $gdResourceLoaderTextResource($extResolved, \"tres\", $fallbackClass);",
        "                if (host.fs.exists($extResolved)) {",
        "                  const $extHandle = host.fs.open($extResolved, \"read\");",
        "                  if ($extHandle !== null) {",
        "                    const $extText = host.fs.readAll($extHandle);",
        "                    host.fs.close($extHandle);",
        "                    const $extObject = ($extWrapper as never as { $object?: { parse(host: Host, text: string, keepText?: boolean): number } }).$object;",
        "                    if ($extObject !== undefined) $extObject.parse(host, $extText, false);",
        "                  }",
        "                }",
        "                $extValue = $extWrapper;",
        "              }",
        "              $extMap.set($extId, $extValue);",
        "            }",
        "          }",
        "        }",
        "        continue;",
        "      }",
        "      if ($line.startsWith(\"[sub_resource\")) {",
        "        const $subId = $gdResourceLoaderTextAttribute($line, \"id\");",
        "        const $subType = $gdResourceLoaderTextAttribute($line, \"type\");",
        "        const $subLines: string[] = [];",
        "        $index += 1;",
        "        while ($index < $lines.length) {",
        "          const $next = ($lines[$index] ?? \"\").trim();",
        "          if ($next.startsWith(\"[\")) { $index -= 1; break; }",
        "          $subLines.push($next);",
        "          $index += 1;",
        "        }",
        "        if ($subId !== \"\") {",
        "          const $subWrapper = $gdResourceLoaderTextResource(path + \"::\" + $subId, \"tres\", $subType === \"\" ? \"Resource\" : $subType);",
        "          const $subObject = ($subWrapper as never as { $object?: { parse(host: Host, text: string, keepText?: boolean, sharedExt?: Map<string, Variant>, sharedSub?: Map<string, Variant>): number } }).$object;",
        "          if ($subObject !== undefined) $subObject.parse(host, \"[gd_resource type=\\\"Resource\\\"]\\n[resource]\\n\" + $subLines.join(\"\\n\") + \"\\n\", false, $extMap, $subMap);",
        "          $subMap.set($subId, $subWrapper);",
        "        }",
        "        continue;",
        "      }",
        "      if ($line.startsWith(\"[node\")) {",
        "        const $nodeName = $gdResourceLoaderTextAttribute($line, \"name\");",
        "        const $nodeType = $gdResourceLoaderTextAttribute($line, \"type\");",
        "        const $nodeParent = $gdResourceLoaderTextAttribute($line, \"parent\");",
        "        const $nodeGroups: string[] = [];",
        "        const $groupsStart = $line.indexOf(\"groups=[\");",
        "        if ($groupsStart >= 0) {",
        "          const $groupsEnd = $line.indexOf(\"]\", $groupsStart);",
        "          if ($groupsEnd > $groupsStart) {",
        "            for (const $part of $gdResourceLoaderTextSplit($line.slice($groupsStart + 8, $groupsEnd))) {",
        "              const $groupItem = $part.trim();",
        "              if ($groupItem.startsWith(\"\\\"\") && $groupItem.endsWith(\"\\\"\") && $groupItem.length >= 2) $nodeGroups.push($groupItem.slice(1, -1));",
        "            }",
        "          }",
        "        }",
        "        let $nodeInstance: Variant = variantNull();",
        "        let $nodeInstancePath = \"\";",
        "        const $instanceMarker = \"instance=ExtResource(\\\"\";",
        "        const $instanceStart = $line.indexOf($instanceMarker);",
        "        if ($instanceStart >= 0) {",
        "          const $instanceIdStart = $instanceStart + $instanceMarker.length;",
        "          const $instanceEnd = $line.indexOf(\"\\\"\", $instanceIdStart);",
        "          const $instanceId = $instanceEnd > $instanceIdStart ? $line.slice($instanceIdStart, $instanceEnd) : \"\";",
        "          const $instanceValue = $extMap.get($instanceId);",
        "          if ($instanceValue !== undefined) {",
        "            $nodeInstance = $instanceValue;",
        "            const $instanceMeta = $instanceValue as never as { $object?: { resource_path?: string } };",
        "            $nodeInstancePath = $instanceMeta.$object !== undefined && typeof $instanceMeta.$object.resource_path === \"string\" ? $instanceMeta.$object.resource_path : \"\";",
        "          }",
        "        }",
        "        const $nodeProps: [string, Variant][] = [];",
        "        $index += 1;",
        "        while ($index < $lines.length) {",
        "          const $next = ($lines[$index] ?? \"\").trim();",
        "          if ($next.startsWith(\"[\")) { $index -= 1; break; }",
        "          if ($next !== \"\" && !$next.startsWith(\";\")) {",
        "            const $nodeEq = $next.indexOf(\"=\");",
        "            if ($nodeEq > 0) {",
        "              const $propKey = $next.slice(0, $nodeEq).trim();",
        "              let $propRaw = $next.slice($nodeEq + 1).trim();",
        "              let $propBalance = $gdResourceLoaderTextBalance($propRaw);",
        "              while ($propBalance > 0 && $index + 1 < $lines.length) {",
        "                $index += 1;",
        "                const $propContinuation = ($lines[$index] ?? \"\").trim();",
        "                $propRaw += \"\\n\" + $propContinuation;",
        "                $propBalance += $gdResourceLoaderTextBalance($propContinuation);",
        "              }",
        "              let $propValue: Variant = variantNull();",
        "              if (($propRaw.startsWith(\"ExtResource(\") || $propRaw.startsWith(\"SubResource(\")) && $propRaw.endsWith(\")\")) {",
        "                const $q1 = $propRaw.indexOf(\"\\\"\");",
        "                const $q2 = $propRaw.indexOf(\"\\\"\", $q1 + 1);",
        "                const $refId = $q1 >= 0 && $q2 > $q1 ? $propRaw.slice($q1 + 1, $q2) : \"\";",
        "                const $ref = $propRaw.startsWith(\"ExtResource(\") ? $extMap.get($refId) : $subMap.get($refId);",
        "                if ($ref !== undefined) $propValue = $ref;",
        "              } else {",
        "                $propValue = $gdResourceLoaderTextValue($propRaw);",
        "              }",
        "              $nodeProps.push([$propKey, $propValue]);",
        "            }",
        "          }",
        "          $index += 1;",
        "        }",
        "        if ($nodeName !== \"\") $sceneNodes.push({ name: $nodeName, type: $nodeInstancePath !== \"\" ? $nodeType : ($nodeType === \"\" ? \"Node\" : $nodeType), parent: $nodeParent, groups: $nodeGroups, props: $nodeProps, instance: $nodeInstance, instancePath: $nodeInstancePath });",
        "        continue;",
        "      }",
        "      if ($line.startsWith(\"[connection\")) {",
        "        const $signal = $gdResourceLoaderTextAttribute($line, \"signal\");",
        "        const $from = $gdResourceLoaderTextAttribute($line, \"from\");",
        "        const $to = $gdResourceLoaderTextAttribute($line, \"to\");",
        "        const $method = $gdResourceLoaderTextAttribute($line, \"method\");",
        "        const $flags = Number($gdResourceLoaderTextPlainAttribute($line, \"flags\")) || 0;",
        "        const $unbinds = Number($gdResourceLoaderTextPlainAttribute($line, \"unbinds\")) || 0;",
        "        let $binds: Variant = ({ kind: \"array\", value: new GdArray([], \"Variant\") } as never as Variant);",
        "        const $bindsStart = $line.indexOf(\"binds=[\");",
        "        if ($bindsStart >= 0) {",
        "          const $bindsEnd = $line.indexOf(\"]\", $bindsStart + 7);",
        "          if ($bindsEnd > $bindsStart) $binds = $gdResourceLoaderTextValue($line.slice($bindsStart + 6, $bindsEnd + 1));",
        "        }",
        "        $sceneConnections.push({ signal: $signal, from: $from, to: $to, method: $method, flags: $flags, binds: $binds, unbinds: $unbinds });",
        "        continue;",
        "      }",
        "      if ($line === \"[resource]\") { $inResource = true; continue; }",
        "      if ($line.startsWith(\"[\")) { $inResource = false; continue; }",
        "      if (!$inResource || $line === \"\" || $line.startsWith(\";\")) continue;",
        "      const $eq = $line.indexOf(\"=\");",
        "      if ($eq <= 0) continue;",
        "      const $key = $line.slice(0, $eq).trim();",
        "      let $rawValue = $line.slice($eq + 1).trim();",
        "      let $balance = $gdResourceLoaderTextBalance($rawValue);",
        "      while ($balance > 0 && $index + 1 < $lines.length) {",
        "        $index += 1;",
        "        const $continuation = ($lines[$index] ?? \"\").trim();",
        "        $rawValue += \"\\n\" + $continuation;",
        "        $balance += $gdResourceLoaderTextBalance($continuation);",
        "      }",
        "      if ($key === \"\") continue;",
        "      if ($key === \"script\" && $rawValue.startsWith(\"ExtResource(\")) $allowCustom = true;",
        "      if (!$allowCustom && $key !== \"resource_name\" && $key !== \"resource_local_to_scene\" && $key !== \"resource_scene_unique_id\") continue;",
        "      let $value: object | number | string | boolean | null = null;",
        "      if ($rawValue.startsWith(\"ExtResource(\") && $rawValue.endsWith(\")\")) {",
        "        const $q1 = $rawValue.indexOf(\"\\\"\");",
        "        const $q2 = $rawValue.indexOf(\"\\\"\", $q1 + 1);",
        "        const $refId = $q1 >= 0 && $q2 > $q1 ? $rawValue.slice($q1 + 1, $q2) : \"\";",
        "        const $ref = $extMap.get($refId);",
        "        if ($ref !== undefined) $value = $ref;",
        "      } else if ($rawValue.startsWith(\"SubResource(\") && $rawValue.endsWith(\")\")) {",
        "        const $q1 = $rawValue.indexOf(\"\\\"\");",
        "        const $q2 = $rawValue.indexOf(\"\\\"\", $q1 + 1);",
        "        const $refId = $q1 >= 0 && $q2 > $q1 ? $rawValue.slice($q1 + 1, $q2) : \"\";",
        "        const $ref = $subMap.get($refId);",
        "        if ($ref !== undefined) $value = $ref;",
        "      } else {",
        "        $value = $gdResourceLoaderTextValue($rawValue);",
        "      }",
        "      $target[$key] = $value;",
        "      $propertyKeys.push($key);",
        "      if ($key === \"script\") { $script = $value; const $scriptMeta = $value as never as { $object?: { resource_path?: string } }; $scriptPath = $scriptMeta.$object !== undefined && typeof $scriptMeta.$object.resource_path === \"string\" ? $scriptMeta.$object.resource_path : \"\"; }",
        "    }",
        "    return 0;",
        "  };",
        "  $methods.can_instantiate = (_host: Host): boolean => {",
        "    for (const $record of $sceneNodes) if ($record.parent === \"\") return true;",
        "    return false;",
        "  };",
        "  $methods.get_state = (_host: Host): Variant => {",
        "    const $state = {",
        "      get_path: (_h: Host): string => $resourcePath,",
        "      get_base_scene_state: (_h: Host): Variant => variantNull(),",
        "      get_node_count: (_h: Host): number => $sceneNodes.length,",
        "      get_node_name: (_h: Host, index: number): string => $sceneNodes[index]?.name ?? \"\",",
        "      get_node_type: (_h: Host, index: number): string => $sceneNodes[index]?.type ?? \"\",",
        "      get_node_path: (_h: Host, index: number, forParent: boolean = false): string => {",
        "        const $record = $sceneNodes[index];",
        "        if ($record === undefined) return \"\";",
        "        if (forParent) { if ($record.parent === \"\") return \"\"; return $record.parent === \".\" ? \".\" : \"./\" + $record.parent; }",
        "        if ($record.parent === \"\") return \".\";",
        "        return $record.parent === \".\" ? \"./\" + $record.name : \"./\" + $record.parent + \"/\" + $record.name;",
        "      },",
        "      get_node_property_count: (_h: Host, index: number): number => $sceneNodes[index]?.props.length ?? 0,",
        "      get_node_property_name: (_h: Host, index: number, prop: number): string => $sceneNodes[index]?.props[prop]?.[0] ?? \"\",",
        "      get_node_property_value: (_h: Host, index: number, prop: number): Variant => {",
        "        const $item = $sceneNodes[index]?.props[prop];",
        "        return $item === undefined ? variantNull() : $item[1];",
        "      },",
        "      get_node_index: (_h: Host, index: number): number => { void index; return -1; },",
        "      get_node_owner_path: (_h: Host, index: number): string => (index === 0 ? \"\" : \".\"),",
        "      get_node_groups: (_h: Host, index: number): GdPackedStringArray => new GdPackedStringArray($sceneNodes[index]?.groups ?? []),",
        "      is_node_instance_placeholder: (_h: Host, index: number): boolean => { void index; return false; },",
        "      get_node_instance_placeholder: (_h: Host, index: number): string => { void index; return \"\"; },",
        "      get_node_instance: (_h: Host, index: number): Variant => $sceneNodes[index]?.instance ?? variantNull(),",
        "      get_connection_count: (_h: Host): number => $sceneConnections.length,",
        "      get_connection_source: (_h: Host, index: number): string => $sceneConnections[index]?.from ?? \"\",",
        "      get_connection_signal: (_h: Host, index: number): string => $sceneConnections[index]?.signal ?? \"\",",
        "      get_connection_target: (_h: Host, index: number): string => $sceneConnections[index]?.to ?? \"\",",
        "      get_connection_method: (_h: Host, index: number): string => $sceneConnections[index]?.method ?? \"\",",
        "      get_connection_flags: (_h: Host, index: number): number => $sceneConnections[index]?.flags ?? 0,",
        "      get_connection_binds: (_h: Host, index: number): Variant => $sceneConnections[index]?.binds ?? variantNull(),",
        "      get_connection_unbinds: (_h: Host, index: number): number => $sceneConnections[index]?.unbinds ?? 0,",
        "    };",
        "    return ({ kind: \"json\", printValue: \"<SceneState#-1>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $state } as never as Variant);",
        "  };",
        "  $methods.instantiate = (_host: Host, editState: number = 0): Variant => {",
        "    void editState;",
        "    if (!$methods.can_instantiate(_host)) return variantNull();",
        "    const $nodes: $GdSceneNode[] = [];",
        "    const $linkNodes: $GdSceneNode[] = [];",
        "    const $pathMap = new Map<string, $GdSceneNode>();",
        "    const $collectInstance = ($node: $GdSceneNode, $basePath: string): void => {",
        "      $nodes.push($node);",
        "      $pathMap.set($basePath, $node);",
        "      for (const $child of $node.children) {",
        "        const $childPath = $basePath === \".\" ? \"./\" + $child.name : $basePath + \"/\" + $child.name;",
        "        $collectInstance($child, $childPath);",
        "      }",
        "    };",
        "    for (const $record of $sceneNodes) {",
        "      const $path = $record.parent === \"\" ? \".\" : ($record.parent === \".\" ? \"./\" + $record.name : \"./\" + $record.parent + \"/\" + $record.name);",
        "      let $node: $GdSceneNode | null = null;",
        "      if ($record.instancePath !== \"\") {",
        "        const $instanceMeta = $record.instance as never as { $object?: { instantiate?: (host: Host, editState?: number) => Variant } };",
        "        const $instanceWrapper = $instanceMeta.$object !== undefined && typeof $instanceMeta.$object.instantiate === \"function\" ? $instanceMeta.$object.instantiate(_host, 0) : variantNull();",
        "        const $instanceWrapperMeta = $instanceWrapper as never as { $object?: $GdSceneNode };",
        "        $node = $instanceWrapperMeta.$object === undefined ? null : $instanceWrapperMeta.$object;",
        "        if ($node !== null) {",
        "          $node.name = $record.name;",
        "          $node.parentPath = $record.parent;",
        "          $node.sceneFilePath = $record.instancePath;",
        "          $node.instancePath = $record.instancePath;",
        "          $node.instanceScene = $record.instance as never as object;",
        "          for (const $group of $record.groups) { if (!$node.groups.includes($group)) $node.groups.push($group); if (!$node.persistentGroups.includes($group)) $node.persistentGroups.push($group); }",
        "          for (const [$key, $value] of $record.props) $node.$gdSetProperty($key, $value as never);",
        "          $collectInstance($node, $path);",
        "        }",
        "      } else {",
        "        const $plain = new $GdSceneNode($record.name, $record.type === \"\" ? \"Node\" : $record.type, $record.parent);",
        "        $plain.groups = $record.groups.slice();",
        "        $plain.persistentGroups = $record.groups.slice();",
        "        for (const [$key, $value] of $record.props) $plain.$gdSetProperty($key, $value as never);",
        "        $node = $plain;",
        "        $nodes.push($plain);",
        "        $pathMap.set($path, $plain);",
        "      }",
        "      if ($node !== null) $linkNodes.push($node);",
        "    }",
        "    let $root: $GdSceneNode | null = null;",
        "    for (const $node of $linkNodes) {",
        "      if ($node.parentPath === \"\") { $root = $node; continue; }",
        "      const $parentPath = $node.parentPath === \".\" ? \".\" : \"./\" + $node.parentPath;",
        "      const $parent = $pathMap.get($parentPath);",
        "      if ($parent !== undefined) { $node.parent = $parent; $parent.children.push($node); }",
        "    }",
        "    if ($root !== null) { for (const $node of $linkNodes) { if ($node !== $root) $node.owner = $root; } }",
        "    return $root === null ? variantNull() : ({ kind: \"json\", printValue: \"<Node#-1>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $root } as never as Variant);",
        "  };",
        "  $methods.pack = (_host: Host, node: $GdSceneNode | null): number => {",
        "    if (node === null || node === undefined) return 31;",
        "    const $records: { name: string; type: string; parent: string; groups: string[]; props: [string, Variant][]; instance: Variant; instancePath: string }[] = [];",
        "    const $visit = ($current: $GdSceneNode, $parentPath: string): void => {",
        "      if ($current !== node && $current.owner !== node) return;",
        "      const $props: [string, Variant][] = [];",
        "      for (const [$key, $value] of $current.props) {",
        "        if ($value === undefined) continue;",
        "        const $boxed = typeof $value === \"object\" && $value !== null && \"kind\" in $value ? $value as never as Variant : $variantBoxRaw($value as never);",
        "        $props.push([$key, $boxed]);",
        "      }",
        "      const $instanceScene = $current.instanceScene === undefined ? variantNull() : $current.instanceScene as never as Variant;",
        "      $records.push({ name: $current.name, type: $current.type, parent: $parentPath, groups: $current.persistentGroups.slice(), props: $props, instance: $instanceScene, instancePath: $current.instancePath });",
        "      const $nextParent = $parentPath === \"\" ? \".\" : ($parentPath === \".\" ? $current.name : $parentPath + \"/\" + $current.name);",
        "      for (const $childNode of $current.children) $visit($childNode, $nextParent);",
        "    };",
        "    $visit(node, \"\");",
        "    $sceneNodes = $records;",
        "    return 0;",
        "  };",
        "  return ({ kind: \"json\", printValue: \"<Resource#-1>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $resource } as never as Variant);",
        "}",
        "function $gdResourceLoaderLoad(host: Host, path: string, typeHint: string, cacheMode: number): Variant {",
        "  void typeHint;",
        "  $gdResourceLoaderCacheReset(host);",
        "  const $localPath = $gdResourceLoaderResolvePath(host, path);",
        "  if ($localPath === \"\") return variantNull();",
        "  const $cached = $gdResourceLoaderCache.get($localPath);",
        "  if (cacheMode === 1 && $cached !== undefined) return $cached;",
        "  if (!host.fs.exists($localPath)) return variantNull();",
        "  const $ext = $gdResourceLoaderPathExtension($localPath);",
        "  if ($ext !== \"json\" && $ext !== \"tres\" && $ext !== \"tscn\") return variantNull();",
        "  const $handle = host.fs.open($localPath, \"read\");",
        "  if ($handle === null) return variantNull();",
        "  const $text = host.fs.readAll($handle);",
        "  host.fs.close($handle);",
        "  if ((cacheMode === 2 || cacheMode === 4) && $cached !== undefined) {",
        "    const $cachedObject = ($cached as never as { $object?: { parse(host: Host, text: string, keepText?: boolean): number } }).$object;",
        "    if ($cachedObject === undefined || $cachedObject.parse(host, $text, false) !== 0) return variantNull();",
        "    return $cached;",
        "  }",
        "  if ($ext !== \"json\") {",
        "    const $wrapper = $gdResourceLoaderTextResource($localPath, $ext);",
        "    const $object = ($wrapper as never as { $object?: { parse(host: Host, text: string, keepText?: boolean): number } }).$object;",
        "    if ($object === undefined || $object.parse(host, $text, false) !== 0) return variantNull();",
        "    if (cacheMode !== 0 && cacheMode !== 3) $gdResourceLoaderCache.set($localPath, $wrapper);",
        "    return $wrapper;",
        "  }",
        "  const $wrapper = $gdJsonNew();",
        "  const $object = ($wrapper as never as { $object?: { parse(host: Host, text: string, keepText?: boolean): number } }).$object;",
        "  if ($object === undefined || $object.parse(host, $text, false) !== 0) return variantNull();",
        "  if (cacheMode !== 0 && cacheMode !== 3) $gdResourceLoaderCache.set($localPath, $wrapper);",
        "  return $wrapper;",
        "}",
        "",
      ]
    : [];
  const resourceLoaderThreadHelper = sets.resourceLoaderThreadHelper
    ? [
        "let $gdResourceLoaderThreadRequests = new Map<string, { status: number; progress: number; cacheMode: number; typeHint: string }>();",
        "function $gdResourceLoaderThreadRequest(host: Host, path: string, typeHint: string, useSubThreads: boolean, cacheMode: number): number {",
        "  void useSubThreads;",
        "  $gdResourceLoaderCacheReset(host);",
        "  const $key = $gdResourceLoaderResolvePath(host, path);",
        "  const $loaded = cacheMode === 1 && $gdResourceLoaderCache.has($key) ? 3 : 1;",
        "  $gdResourceLoaderThreadRequests.set($key, { status: $loaded, progress: $loaded === 3 ? 1 : 0, cacheMode, typeHint });",
        "  return 0;",
        "}",
        "function $gdResourceLoaderThreadStatus(host: Host, path: string, progress: { clear(): void; append(value: Variant): void } | null): number {",
        "  $gdResourceLoaderCacheReset(host);",
        "  const $request = $gdResourceLoaderThreadRequests.get($gdResourceLoaderResolvePath(host, path));",
        "  if (progress !== null) {",
        "    progress.clear();",
        "    progress.append(variantFloat($request === undefined ? 0 : $request.progress));",
        "  }",
        "  return $request === undefined ? 0 : $request.status;",
        "}",
        "function $gdResourceLoaderThreadGet(host: Host, path: string): Variant {",
        "  $gdResourceLoaderCacheReset(host);",
        "  const $key = $gdResourceLoaderResolvePath(host, path);",
        "  const $request = $gdResourceLoaderThreadRequests.get($key);",
        "  if ($request === undefined) {",
        "    return ({ kind: \"json\", printValue: \"<Object#null>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $scriptNull: true } as never as Variant);",
        "  }",
        "  $gdResourceLoaderThreadRequests.delete($key);",
        "  return $gdResourceLoaderLoad(host, $key, $request.typeHint, $request.cacheMode);",
        "}",
        "",
      ]
    : [];
  const resourceUidBaseHelper =
    sets.resourceUidHelper ||
    sets.resourceLoaderUidHelper ||
    sets.resourceLoaderLoadHelper ||
    sets.resourceLoaderHelper ||
    sets.resourceLoaderDependenciesHelper
      ? [
          "const $gdResourceUidExact = new Map<number, bigint>();",
          "function $gdResourceUidDecode(text: string): bigint {",
          "  if (!text.startsWith(\"uid://\")) return -1n;",
          "  const $body = text.slice(6);",
          "  let $value = 0n;",
          "  for (let $i = 0; $i < $body.length; $i += 1) {",
          "    const $code = $body.charCodeAt($i);",
          "    let $digit = -1;",
          "    if ($code >= 97 && $code <= 122) $digit = $code - 97;",
          "    else if ($code >= 48 && $code <= 57) $digit = $code - 48 + 25;",
          "    else return -1n;",
          "    $value = $value * 34n + BigInt($digit);",
          "  }",
          "  return BigInt.asIntN(64, $value);",
          "}",
          "",
        ]
      : [];
  const resourceUidRegistryHelper =
    sets.resourceUidHelper ||
    sets.resourceLoaderLoadHelper ||
    sets.resourceLoaderHelper ||
    sets.resourceLoaderDependenciesHelper
      ? [
          "let $gdResourceUidRegistryHost: Host | null = null;",
          "let $gdResourceUidPaths = new Map<string, string>();",
          "function $gdResourceUidRegistryReset(host: Host): void {",
          "  if ($gdResourceUidRegistryHost !== host) {",
          "    $gdResourceUidRegistryHost = host;",
          "    $gdResourceUidPaths = new Map<string, string>();",
          "  }",
          "}",
          "function $gdResourceUidResolve(host: Host, uid: string): string {",
          "  $gdResourceUidRegistryReset(host);",
          "  const $value = $gdResourceUidDecode(uid);",
          "  if ($value < 0n) return \"\";",
          "  $gdResourceUidExact.set(Number($value), $value);",
          "  return $gdResourceUidPaths.get($value.toString()) ?? \"\";",
          "}",
          "",
        ]
      : [];
  const resourceUidMetadataHelper =
    sets.resourceUidHelper || sets.resourceLoaderUidHelper
      ? [
          "function $gdResourceUidMetadata(host: Host, path: string): string {",
          "  const $slash = path.lastIndexOf(\"/\");",
          "  const $dot = path.lastIndexOf(\".\");",
          "  const $ext = $dot <= $slash + 1 ? \"\" : path.slice($dot + 1).toLowerCase();",
          "  if (($ext === \"tres\" || $ext === \"tscn\") && host.fs.exists(path)) {",
          "    const $handle = host.fs.open(path, \"read\");",
          "    if ($handle !== null) {",
          "      const $text = host.fs.readAll($handle);",
          "      host.fs.close($handle);",
          "      const $newline = $text.indexOf(\"\\n\");",
          "      const $header = ($newline < 0 ? $text : $text.slice(0, $newline)).trim();",
          "      if ($header.startsWith(\"[gd_resource\") || $header.startsWith(\"[gd_scene\")) {",
          "        const $needle = \"uid=\\\"\";",
          "        const $start = $header.indexOf($needle);",
          "        if ($start >= 0) {",
          "          const $valueStart = $start + $needle.length;",
          "          const $end = $header.indexOf(\"\\\"\", $valueStart);",
          "          if ($end > $valueStart) return $header.slice($valueStart, $end);",
          "        }",
          "      }",
          "    }",
          "  }",
          "  const $sidecar = path + \".uid\";",
          "  if (!host.fs.exists($sidecar)) return \"\";",
          "  const $handle = host.fs.open($sidecar, \"read\");",
          "  if ($handle === null) return \"\";",
          "  const $text = host.fs.readAll($handle).trim();",
          "  host.fs.close($handle);",
          "  return $text.startsWith(\"uid://\") ? $text : \"\";",
          "}",
          "",
        ]
      : [];
  const resourceUidHelper = sets.resourceUidHelper
    ? [
        "let $gdResourceUidHost: Host | null = null;",
        "let $gdResourceUidPathToKeys = new Map<string, string>();",
        "let $gdResourceUidCounter = 1n;",
        "function $gdResourceUidReset(host: Host): void {",
        "  $gdResourceUidRegistryReset(host);",
        "  if ($gdResourceUidHost !== host) {",
        "    $gdResourceUidHost = host;",
        "    $gdResourceUidPathToKeys = new Map<string, string>();",
        "    $gdResourceUidCounter = 1n;",
        "  }",
        "}",
        "function $gdResourceUidToBig(id: number): bigint {",
        "  const $exact = $gdResourceUidExact.get(id);",
        "  if ($exact !== undefined) return $exact;",
        "  return BigInt.asIntN(64, BigInt(Math.trunc(id)));",
        "}",
        "function $gdResourceUidKey(id: number): string {",
        "  return $gdResourceUidToBig(id).toString();",
        "}",
        "function $gdResourceUidEncode(value: bigint): string {",
        "  if (value < 0n) return \"uid://<invalid>\";",
        "  if (value === 0n) return \"uid://a\";",
        "  const $chars: string[] = [];",
        "  let $remaining = BigInt.asUintN(64, value);",
        "  while ($remaining > 0n) {",
        "    const $digit = Number($remaining % 34n);",
        "    $chars.push($digit < 25 ? String.fromCharCode(97 + $digit) : String.fromCharCode(48 + $digit - 25));",
        "    $remaining /= 34n;",
        "  }",
        "  $chars.reverse();",
        "  return \"uid://\" + $chars.join(\"\");",
        "}",
        "function $gdResourceUidTextToId(host: Host, text: string): number {",
        "  $gdResourceUidReset(host);",
        "  const $value = $gdResourceUidDecode(text);",
        "  const $numberValue = Number($value);",
        "  $gdResourceUidExact.set($numberValue, $value);",
        "  return $numberValue;",
        "}",
        "function $gdResourceUidIdToText(host: Host, id: number): string {",
        "  $gdResourceUidReset(host);",
        "  return $gdResourceUidEncode($gdResourceUidToBig(id));",
        "}",
        "function $gdResourceUidCreateId(host: Host): number {",
        "  $gdResourceUidReset(host);",
        "  for (;;) {",
        "    const $candidate = $gdResourceUidCounter;",
        "    $gdResourceUidCounter += 1n;",
        "    if ($gdResourceUidPaths.has($candidate.toString())) continue;",
        "    const $numberValue = Number($candidate);",
        "    $gdResourceUidExact.set($numberValue, $candidate);",
        "    return $numberValue;",
        "  }",
        "}",
        "function $gdResourceUidCreateIdForPath(host: Host, path: string): number {",
        "  $gdResourceUidReset(host);",
        "  let $hash = 1469598103934665603n;",
        "  for (let $i = 0; $i < path.length; $i += 1) {",
        "    $hash = BigInt.asUintN(64, ($hash ^ BigInt(path.charCodeAt($i))) * 1099511628211n);",
        "  }",
        "  let $candidate = BigInt.asIntN(64, $hash & 0x7fffffffffffffffn);",
        "  if ($candidate <= 0n) $candidate = 1n;",
        "  const $numberValue = Number($candidate);",
        "  $gdResourceUidExact.set($numberValue, $candidate);",
        "  return $numberValue;",
        "}",
        "function $gdResourceUidHasId(host: Host, id: number): boolean {",
        "  $gdResourceUidReset(host);",
        "  return $gdResourceUidPaths.has($gdResourceUidKey(id));",
        "}",
        "function $gdResourceUidAddId(host: Host, id: number, path: string): void {",
        "  $gdResourceUidReset(host);",
        "  const $key = $gdResourceUidKey(id);",
        "  $gdResourceUidPaths.set($key, path);",
        "  $gdResourceUidPathToKeys.set(path, $key);",
        "}",
        "function $gdResourceUidSetId(host: Host, id: number, path: string): void {",
        "  $gdResourceUidReset(host);",
        "  const $key = $gdResourceUidKey(id);",
        "  const $old = $gdResourceUidPaths.get($key);",
        "  if ($old !== undefined) $gdResourceUidPathToKeys.delete($old);",
        "  $gdResourceUidPaths.set($key, path);",
        "  $gdResourceUidPathToKeys.set(path, $key);",
        "}",
        "function $gdResourceUidGetIdPath(host: Host, id: number): string {",
        "  $gdResourceUidReset(host);",
        "  return $gdResourceUidPaths.get($gdResourceUidKey(id)) ?? \"\";",
        "}",
        "function $gdResourceUidRemoveId(host: Host, id: number): void {",
        "  $gdResourceUidReset(host);",
        "  const $key = $gdResourceUidKey(id);",
        "  const $old = $gdResourceUidPaths.get($key);",
        "  if ($old !== undefined) $gdResourceUidPathToKeys.delete($old);",
        "  $gdResourceUidPaths.delete($key);",
        "}",
        "function $gdResourceUidUidToPath(host: Host, uid: string): string {",
        "  return $gdResourceUidResolve(host, uid);",
        "}",
        "function $gdResourceUidPathToUid(host: Host, path: string): string {",
        "  $gdResourceUidReset(host);",
        "  const $uid = $gdResourceUidMetadata(host, path);",
        "  return $uid === \"\" ? path : $uid;",
        "}",
        "function $gdResourceUidEnsurePath(host: Host, path: string): string {",
        "  if (path.startsWith(\"uid://\")) return $gdResourceUidUidToPath(host, path);",
        "  $gdResourceUidReset(host);",
        "  return path;",
        "}",
        "",
      ]
    : [];
  const resourceLoaderUidHelper = sets.resourceLoaderUidHelper
    ? [
        "function $gdResourceLoaderGetResourceUid(host: Host, path: string): number {",
        "  const $uid = $gdResourceUidMetadata(host, path);",
        "  if ($uid === \"\") return -1;",
        "  const $value = $gdResourceUidDecode($uid);",
        "  if ($value < 0n) return -1;",
        "  const $numberValue = Number($value);",
        "  $gdResourceUidExact.set($numberValue, $value);",
        "  return $numberValue;",
        "}",
        "",
      ]
    : [];
  const jsonClassHelper = sets.jsonClassHelper
    ? [
        "function $gdJsonTokenName(type: string): string {",
        "  if (type === \"curlyOpen\") return \"'{'\";",
        "  if (type === \"curlyClose\") return \"'}'\";",
        "  if (type === \"bracketOpen\") return \"'['\";",
        "  if (type === \"bracketClose\") return \"']'\";",
        "  if (type === \"identifier\") return \"identifier\";",
        "  if (type === \"string\") return \"string\";",
        "  if (type === \"number\") return \"number\";",
        "  if (type === \"colon\") return \"':'\";",
        "  if (type === \"comma\") return \"','\";",
        "  if (type === \"eof\") return \"EOF\";",
        "  return \"invalid\";",
        "}",
        "function $gdJsonHex4(text: string, start: number, state: { index: number; line: number; error: string }): number {",
        "  let $value = 0;",
        "  for (let $i = 0; $i < 4; $i += 1) {",
        "    if (start + $i >= text.length) {",
        "      state.error = \"Unterminated string\";",
        "      return -1;",
        "    }",
        "    const $c = text.charCodeAt(start + $i);",
        "    let $digit = -1;",
        "    if ($c >= 48 && $c <= 57) $digit = $c - 48;",
        "    else if ($c >= 97 && $c <= 102) $digit = $c - 87;",
        "    else if ($c >= 65 && $c <= 70) $digit = $c - 55;",
        "    if ($digit < 0) {",
        "      state.error = \"Malformed hex constant in string\";",
        "      return -1;",
        "    }",
        "    $value = ($value << 4) | $digit;",
        "  }",
        "  return $value;",
        "}",
        "function $gdJsonReadToken(text: string, state: { index: number; line: number; error: string }): { type: string; value: string } {",
        "  const $len = text.length;",
        "  if ($len === 0) {",
        "    state.error = \"Unknown error getting token\";",
        "    return { type: \"invalid\", value: \"\" };",
        "  }",
        "  while (state.index < $len) {",
        "    const $ch = text.charAt(state.index);",
        "    if ($ch === \"\\n\") {",
        "      state.line += 1;",
        "      state.index += 1;",
        "      continue;",
        "    }",
        "    if ($ch === \"{\") { state.index += 1; return { type: \"curlyOpen\", value: \"\" }; }",
        "    if ($ch === \"}\") { state.index += 1; return { type: \"curlyClose\", value: \"\" }; }",
        "    if ($ch === \"[\") { state.index += 1; return { type: \"bracketOpen\", value: \"\" }; }",
        "    if ($ch === \"]\") { state.index += 1; return { type: \"bracketClose\", value: \"\" }; }",
        "    if ($ch === \":\") { state.index += 1; return { type: \"colon\", value: \"\" }; }",
        "    if ($ch === \",\") { state.index += 1; return { type: \"comma\", value: \"\" }; }",
        "    if ($ch === \"\\\"\") {",
        "      state.index += 1;",
        "      let $str = \"\";",
        "      for (;;) {",
        "        if (state.index >= $len) {",
        "          state.error = \"Unterminated string\";",
        "          return { type: \"invalid\", value: \"\" };",
        "        }",
        "        const $c = text.charAt(state.index);",
        "        if ($c === \"\\\"\") {",
        "          state.index += 1;",
        "          break;",
        "        }",
        "        if ($c === \"\\\\\") {",
        "          state.index += 1;",
        "          if (state.index >= $len) {",
        "            state.error = \"Unterminated string\";",
        "            return { type: \"invalid\", value: \"\" };",
        "          }",
        "          const $next = text.charAt(state.index);",
        "          if ($next === \"\\\"\") $str += \"\\\"\";",
        "          else if ($next === \"\\\\\") $str += \"\\\\\";",
        "          else if ($next === \"/\") $str += \"/\";",
        "          else if ($next === \"b\") $str += \"\\b\";",
        "          else if ($next === \"t\") $str += \"\\t\";",
        "          else if ($next === \"n\") $str += \"\\n\";",
        "          else if ($next === \"f\") $str += \"\\f\";",
        "          else if ($next === \"r\") $str += \"\\r\";",
        "          else if ($next === \"u\") {",
        "            const $lead = $gdJsonHex4(text, state.index + 1, state);",
        "            if ($lead < 0) return { type: \"invalid\", value: \"\" };",
        "            state.index += 4;",
        "            let $code = $lead;",
        "            if (($code & 0xfffffc00) === 0xd800) {",
        "              if (state.index + 1 >= $len || text.charAt(state.index + 1) !== \"\\\\\" || state.index + 2 >= $len || text.charAt(state.index + 2) !== \"u\") {",
        "                state.error = \"Invalid UTF-16 sequence in string, unpaired lead surrogate\";",
        "                return { type: \"invalid\", value: \"\" };",
        "              }",
        "              const $trail = $gdJsonHex4(text, state.index + 3, state);",
        "              if ($trail < 0) return { type: \"invalid\", value: \"\" };",
        "              if (($trail & 0xfffffc00) !== 0xdc00) {",
        "                state.error = \"Invalid UTF-16 sequence in string, unpaired lead surrogate\";",
        "                return { type: \"invalid\", value: \"\" };",
        "              }",
        "              $code = ($code << 10) + $trail - ((0xd800 << 10) + 0xdc00 - 0x10000);",
        "              state.index += 6;",
        "            } else if (($code & 0xfffffc00) === 0xdc00) {",
        "              state.error = \"Invalid UTF-16 sequence in string, unpaired trail surrogate\";",
        "              return { type: \"invalid\", value: \"\" };",
        "            }",
        "            $str += String.fromCodePoint($code);",
        "          } else {",
        "            state.error = \"Invalid escape sequence\";",
        "            return { type: \"invalid\", value: \"\" };",
        "          }",
        "          state.index += 1;",
        "          continue;",
        "        }",
        "        if ($c === \"\\n\") state.line += 1;",
        "        $str += $c;",
        "        state.index += 1;",
        "      }",
        "      return { type: \"string\", value: $str };",
        "    }",
        "    const $code = text.charCodeAt(state.index);",
        "    if ($code <= 32) {",
        "      state.index += 1;",
        "      continue;",
        "    }",
        "    if ($ch === \"-\" || ($code >= 48 && $code <= 57)) {",
        "      const $match = /^-?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)(?:[eE][+-]?[0-9]+)?/.exec(text.slice(state.index));",
        "      if ($match !== null) state.index += $match[0].length;",
        "      return { type: \"number\", value: \"\" };",
        "    }",
        "    if (($code >= 65 && $code <= 90) || ($code >= 97 && $code <= 122) || $ch === \"_\") {",
        "      let $id = \"\";",
        "      while (state.index < $len) {",
        "        const $c = text.charCodeAt(state.index);",
        "        if (($c >= 65 && $c <= 90) || ($c >= 97 && $c <= 122) || $c === 95) {",
        "          $id += text.charAt(state.index);",
        "          state.index += 1;",
        "        } else {",
        "          break;",
        "        }",
        "      }",
        "      return { type: \"identifier\", value: $id };",
        "    }",
        "    state.error = \"Unexpected character\";",
        "    return { type: \"invalid\", value: \"\" };",
        "  }",
        "  return { type: \"eof\", value: \"\" };",
        "}",
        "function $gdJsonParseValue(text: string, token: { type: string; value: string }, state: { index: number; line: number; error: string }, depth: number): boolean {",
        "  if (depth > 512) {",
        "    state.error = \"JSON structure is too deep\";",
        "    return false;",
        "  }",
        "  if (token.type === \"curlyOpen\") return $gdJsonParseObject(text, state, depth + 1);",
        "  if (token.type === \"bracketOpen\") return $gdJsonParseArray(text, state, depth + 1);",
        "  if (token.type === \"identifier\") {",
        "    if (token.value === \"true\" || token.value === \"false\" || token.value === \"null\") return true;",
        "    state.error = \"Expected 'true', 'false', or 'null', got '\" + token.value + \"'\";",
        "    return false;",
        "  }",
        "  if (token.type === \"number\" || token.type === \"string\") return true;",
        "  state.error = \"Expected value, got '\" + $gdJsonTokenName(token.type) + \"'\";",
        "  return false;",
        "}",
        "function $gdJsonParseArray(text: string, state: { index: number; line: number; error: string }, depth: number): boolean {",
        "  let $needComma = false;",
        "  while (state.index < text.length) {",
        "    const $token = $gdJsonReadToken(text, state);",
        "    if (state.error !== \"\") return false;",
        "    if ($token.type === \"bracketClose\") return true;",
        "    if ($needComma) {",
        "      if ($token.type !== \"comma\") {",
        "        state.error = \"Expected ','\";",
        "        return false;",
        "      }",
        "      $needComma = false;",
        "      continue;",
        "    }",
        "    if (!$gdJsonParseValue(text, $token, state, depth)) return false;",
        "    $needComma = true;",
        "  }",
        "  state.error = \"Expected ']'\";",
        "  return false;",
        "}",
        "function $gdJsonParseObject(text: string, state: { index: number; line: number; error: string }, depth: number): boolean {",
        "  let $atKey = true;",
        "  let $needComma = false;",
        "  while (state.index < text.length) {",
        "    if ($atKey) {",
        "      let $token = $gdJsonReadToken(text, state);",
        "      if (state.error !== \"\") return false;",
        "      if ($token.type === \"curlyClose\") return true;",
        "      if ($needComma) {",
        "        if ($token.type !== \"comma\") {",
        "          state.error = \"Expected '}' or ','\";",
        "          return false;",
        "        }",
        "        $needComma = false;",
        "        continue;",
        "      }",
        "      if ($token.type !== \"string\") {",
        "        state.error = \"Expected key\";",
        "        return false;",
        "      }",
        "      $token = $gdJsonReadToken(text, state);",
        "      if (state.error !== \"\") return false;",
        "      if ($token.type !== \"colon\") {",
        "        state.error = \"Expected ':'\";",
        "        return false;",
        "      }",
        "      $atKey = false;",
        "    } else {",
        "      const $token = $gdJsonReadToken(text, state);",
        "      if (state.error !== \"\") return false;",
        "      if (!$gdJsonParseValue(text, $token, state, depth)) return false;",
        "      $needComma = true;",
        "      $atKey = true;",
        "    }",
        "  }",
        "  state.error = \"Expected '}'\";",
        "  return false;",
        "}",
        "function $gdJsonValidate(text: string, state: { index: number; line: number; error: string }): boolean {",
        "  state.index = 0;",
        "  state.line = 0;",
        "  state.error = \"\";",
        "  const $first = $gdJsonReadToken(text, state);",
        "  if (state.error !== \"\") return false;",
        "  if (!$gdJsonParseValue(text, $first, state, 0)) return false;",
        "  if (state.index < text.length) {",
        "    const $next = $gdJsonReadToken(text, state);",
        "    if (state.error !== \"\" || $next.type !== \"eof\") {",
        "      state.error = \"Expected 'EOF'\";",
        "      return false;",
        "    }",
        "  }",
        "  return true;",
        "}",
        "function $gdJsonNormalize(text: string): string {",
        "  let $out = \"\";",
        "  let $inString = false;",
        "  let $escaped = false;",
        "  for (let $i = 0; $i < text.length; $i += 1) {",
        "    const $ch = text.charAt($i);",
        "    if ($inString) {",
        "      if ($escaped) {",
        "        $out += $ch;",
        "        $escaped = false;",
        "        continue;",
        "      }",
        "      if ($ch === \"\\\\\") {",
        "        $out += $ch;",
        "        $escaped = true;",
        "        continue;",
        "      }",
        "      if ($ch === \"\\\"\") {",
        "        $out += $ch;",
        "        $inString = false;",
        "        continue;",
        "      }",
        "      const $code = text.charCodeAt($i);",
        "      if ($code === 10) $out += \"\\\\n\";",
        "      else if ($code === 13) $out += \"\\\\r\";",
        "      else if ($code === 9) $out += \"\\\\t\";",
        "      else if ($code === 8) $out += \"\\\\b\";",
        "      else if ($code === 12) $out += \"\\\\f\";",
        "      else if ($code < 32) $out += \"\\\\u\" + $code.toString(16).padStart(4, \"0\");",
        "      else $out += $ch;",
        "      continue;",
        "    }",
        "    if ($ch === \"\\\"\") {",
        "      $inString = true;",
        "      $out += $ch;",
        "      continue;",
        "    }",
        "    if ($ch === \",\") {",
        "      let $j = $i + 1;",
        "      while ($j < text.length && text.charCodeAt($j) <= 32) $j += 1;",
        "      if ($j < text.length && (text.charAt($j) === \"]\" || text.charAt($j) === \"}\")) continue;",
        "    }",
        "    $out += $ch;",
        "  }",
        "  return $out;",
        "}",
        "",
        "function $gdJsonNew(): Variant {",
        "  const $wrapper: { data: Variant; parsedText: string; errorLine: number; errorMessage: string; parse: (host: Host, text: string, keepText?: boolean) => number; get_data: (host: Host) => Variant; set_data: (host: Host, value: Variant) => void; get_error_line: (host: Host) => number; get_error_message: (host: Host) => string; get_parsed_text: (host: Host) => string } = {",
        "    data: variantNull(),",
        "    parsedText: \"\",",
        "    errorLine: 0,",
        "    errorMessage: \"\",",
        "    parse: (_host: Host, text: string, keepText: boolean = false): number => {",
        "      const $state = { index: 0, line: 0, error: \"\" };",
        "      const $ok = $gdJsonValidate(text, $state);",
        "      if (keepText) $wrapper.parsedText = text;",
        "      if (!$ok) {",
        "        $wrapper.errorMessage = $state.error;",
        "        $wrapper.errorLine = $state.line;",
        "        if ($state.error === \"Expected 'EOF'\") $wrapper.data = variantNull();",
        "        return $state.error === \"JSON structure is too deep\" ? 6 : 43;",
        "      }",
        "      try {",
        "        $wrapper.data = gdJsonParse($gdJsonNormalize(text));",
        "      } catch {",
        "        $wrapper.errorMessage = \"Invalid JSON\";",
        "        $wrapper.errorLine = 0;",
        "        return 43;",
        "      }",
        "      $wrapper.errorLine = 0;",
        "      return 0;",
        "    },",
        "    get_data: (_host: Host): Variant => $wrapper.data,",
        "    set_data: (_host: Host, value: Variant): void => {",
        "      $wrapper.data = value;",
        "      $wrapper.parsedText = \"\";",
        "    },",
        "    get_error_line: (_host: Host): number => $wrapper.errorLine,",
        "    get_error_message: (_host: Host): string => $wrapper.errorMessage,",
        "    get_parsed_text: (_host: Host): string => $wrapper.parsedText,",
        "  } as never;",
        "  return ({ kind: \"json\", printValue: \"<JSON#-1>\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $wrapper } as never as Variant);",
        "}",
        "",
      ]
    : [];
  const streamPeerBufferHelper = sets.streamPeerBufferHelper
    ? [
        "function $gdSpbEncodeUtf8(text: string): number[] {",
        "  const $bytes: number[] = [];",
        "  for (let $i = 0; $i < text.length; $i += 1) {",
        "    let $code = text.charCodeAt($i);",
        "    if ($code >= 0xd800 && $code <= 0xdbff && $i + 1 < text.length) {",
        "      const $next = text.charCodeAt($i + 1);",
        "      if ($next >= 0xdc00 && $next <= 0xdfff) {",
        "        $code = 0x10000 + (($code - 0xd800) << 10) + ($next - 0xdc00);",
        "        $i += 1;",
        "      }",
        "    }",
        "    if ($code < 0x80) $bytes.push($code);",
        "    else if ($code < 0x800) $bytes.push(0xc0 | ($code >> 6), 0x80 | ($code & 0x3f));",
        "    else if ($code < 0x10000) $bytes.push(0xe0 | ($code >> 12), 0x80 | (($code >> 6) & 0x3f), 0x80 | ($code & 0x3f));",
        "    else $bytes.push(0xf0 | ($code >> 18), 0x80 | (($code >> 12) & 0x3f), 0x80 | (($code >> 6) & 0x3f), 0x80 | ($code & 0x3f));",
        "  }",
        "  return $bytes;",
        "}",
        "function $gdSpbDecodeUtf8(bytes: readonly number[]): string {",
        "  let $out = '';",
        "  let $i = 0;",
        "  while ($i < bytes.length) {",
        "    const $first = bytes[$i] ?? 0;",
        "    if ($first < 0x80) { $out += String.fromCharCode($first); $i += 1; }",
        "    else if (($first & 0xe0) === 0xc0) { const $b = bytes[$i + 1] ?? 0; $out += String.fromCharCode((($first & 0x1f) << 6) | ($b & 0x3f)); $i += 2; }",
        "    else if (($first & 0xf0) === 0xe0) { const $b = bytes[$i + 1] ?? 0; const $c = bytes[$i + 2] ?? 0; $out += String.fromCharCode((($first & 0x0f) << 12) | (($b & 0x3f) << 6) | ($c & 0x3f)); $i += 3; }",
        "    else { const $b = bytes[$i + 1] ?? 0; const $c = bytes[$i + 2] ?? 0; const $d = bytes[$i + 3] ?? 0; const $point = (($first & 0x07) << 18) | (($b & 0x3f) << 12) | (($c & 0x3f) << 6) | ($d & 0x3f); const $adjusted = $point - 0x10000; $out += String.fromCharCode(0xd800 + ($adjusted >> 10), 0xdc00 + ($adjusted & 0x3ff)); $i += 4; }",
        "  }",
        "  return $out;",
        "}",
        "function $gdSpbFloat32Bytes(value: number): number[] {",
        "  if (Number.isNaN(value)) return [0, 0, 0xc0, 0x7f];",
        "  const $negative = value < 0 || Object.is(value, -0);",
        "  const $abs = $negative ? -value : value;",
        "  let $bits = 0;",
        "  if ($abs === Number.POSITIVE_INFINITY) $bits = 0x7f800000;",
        "  else if ($abs !== 0) {",
        "    let $exp = Math.floor(Math.log2($abs));",
        "    let $scaled = $abs / Math.pow(2, $exp);",
        "    if ($scaled >= 2) { $exp += 1; $scaled = $abs / Math.pow(2, $exp); }",
        "    else if ($scaled < 1) { $exp -= 1; $scaled = $abs / Math.pow(2, $exp); }",
        "    if ($exp < -126) {",
        "      $bits = Math.round($abs / Math.pow(2, -149));",
        "    } else {",
        "      let $frac = Math.round(($scaled - 1) * 8388608);",
        "      let $biased = $exp + 127;",
        "      if ($frac >= 8388608) { $frac = 0; $biased += 1; }",
        "      $bits = (($biased << 23) | $frac) >>> 0;",
        "    }",
        "  }",
        "  if ($negative) $bits = ($bits | 0x80000000) >>> 0;",
        "  return [$bits & 0xff, ($bits >>> 8) & 0xff, ($bits >>> 16) & 0xff, ($bits >>> 24) & 0xff];",
        "}",
        "function $gdSpbDoubleBytes(value: number): number[] {",
        "  if (Number.isNaN(value)) return [0, 0, 0, 0, 0, 0, 0xf8, 0x7f];",
        "  const $negative = value < 0 || Object.is(value, -0);",
        "  const $abs = $negative ? -value : value;",
        "  let $low = 0;",
        "  let $high = 0;",
        "  if ($abs === Number.POSITIVE_INFINITY) $high = 0x7ff00000;",
        "  else if ($abs !== 0) {",
        "    let $exp = Math.floor(Math.log2($abs));",
        "    let $scaled = $abs / Math.pow(2, $exp);",
        "    if ($scaled >= 2) { $exp += 1; $scaled = $abs / Math.pow(2, $exp); }",
        "    else if ($scaled < 1) { $exp -= 1; $scaled = $abs / Math.pow(2, $exp); }",
        "    let $biased = 0;",
        "    let $fraction = 0;",
        "    if ($exp < -1022) { $biased = 0; $fraction = Math.floor($abs / Math.pow(2, -1074)); }",
        "    else { $biased = $exp + 1023; $fraction = Math.floor(($scaled - 1) * 4503599627370496); }",
        "    $low = $fraction % 4294967296;",
        "    $high = $biased * 1048576 + Math.floor($fraction / 4294967296);",
        "  }",
        "  if ($negative) $high = ($high | 0x80000000) >>> 0;",
        "  return [$low & 0xff, ($low >>> 8) & 0xff, ($low >>> 16) & 0xff, ($low >>> 24) & 0xff, $high & 0xff, ($high >>> 8) & 0xff, ($high >>> 16) & 0xff, ($high >>> 24) & 0xff];",
        "}",
        "function $gdSpbHalfBits(value: number): number {",
        "  const $f = Math.fround(value);",
        "  const $bytes = $gdSpbFloat32Bytes($f);",
        "  const $bits = (($bytes[0] ?? 0) | (($bytes[1] ?? 0) << 8) | (($bytes[2] ?? 0) << 16) | (($bytes[3] ?? 0) << 24)) >>> 0;",
        "  const $sign = ($bits >>> 16) & 0x8000;",
        "  const $exp = ($bits >>> 23) & 0xff;",
        "  const $frac = $bits & 0x7fffff;",
        "  if ($exp === 0xff) return $sign | ($frac !== 0 ? 0x7e00 : 0x7c00);",
        "  const $halfExp = $exp - 127 + 15;",
        "  if ($halfExp >= 0x1f) return $sign | 0x7c00;",
        "  if ($halfExp <= 0) {",
        "    if ($halfExp < -10) return $sign;",
        "    const $mant = ($frac | 0x800000) >> (1 - $halfExp);",
        "    const $rounded = ($mant + 0x1000) >> 13;",
        "    return $sign | $rounded;",
        "  }",
        "  const $rounded = $frac + 0x1000;",
        "  const $mant = $rounded >> 13;",
        "  if ($mant === 0x400) return $sign | (($halfExp + 1) << 10);",
        "  return $sign | ($halfExp << 10) | $mant;",
        "}",
        "function $gdSpbHalfToFloat(half: number): number {",
        "  const $bits = half & 0xffff;",
        "  const $sign = ($bits & 0x8000) !== 0 ? -1 : 1;",
        "  const $exp = ($bits >> 10) & 0x1f;",
        "  const $frac = $bits & 0x3ff;",
        "  let $value = 0;",
        "  if ($exp === 0) $value = $frac * Math.pow(2, -24);",
        "  else if ($exp === 31) $value = $frac === 0 ? Number.POSITIVE_INFINITY : Number.NaN;",
        "  else $value = (1 + $frac / 1024) * Math.pow(2, $exp - 15);",
        "  return $sign * $value;",
        "}",
        "function $gdStreamPeerBufferNew(): Variant {",
        "  const $state: { data: number[]; pos: number; big: boolean } = { data: [], pos: 0, big: false };",
        "  const $writeByte = (value: number): void => { const $index = $state.pos; if ($index < 0) return; while ($state.data.length <= $index) $state.data.push(0); $state.data[$index] = Math.trunc(value) & 0xff; $state.pos += 1; };",
        "  const $readByte = (): number => { if ($state.pos < 0 || $state.pos >= $state.data.length) return 0; const $value = $state.data[$state.pos] ?? 0; $state.pos += 1; return $value; };",
        "  const $writeUint = (value: number, count: number): void => { const $bytes: number[] = []; let $v = Math.trunc(value); for (let $i = 0; $i < count; $i += 1) { $bytes.push($v & 0xff); $v = Math.floor($v / 256); } if ($state.big) $bytes.reverse(); for (const $byte of $bytes) $writeByte($byte); };",
        "  const $writeU64 = (value: number): void => { let $v = BigInt.asUintN(64, BigInt(Math.trunc(value))); const $bytes: number[] = []; for (let $i = 0; $i < 8; $i += 1) { $bytes.push(Number($v & 255n)); $v >>= 8n; } if ($state.big) $bytes.reverse(); for (const $byte of $bytes) $writeByte($byte); };",
        "  const $readUint = (count: number): number => { const $bytes: number[] = []; for (let $i = 0; $i < count; $i += 1) $bytes.push($readByte()); if ($state.big) $bytes.reverse(); let $value = 0; for (let $i = $bytes.length - 1; $i >= 0; $i -= 1) $value = $value * 256 + ($bytes[$i] ?? 0); return $value; };",
        "  const $readU64 = (signed: boolean): number => { const $bytes: number[] = []; for (let $i = 0; $i < 8; $i += 1) $bytes.push($readByte()); if ($state.big) $bytes.reverse(); let $value = 0n; for (let $i = 7; $i >= 0; $i -= 1) $value = ($value << 8n) | BigInt($bytes[$i] ?? 0); if (signed) $value = BigInt.asIntN(64, $value); return Number($value); };",
        "  const $writeFloat32 = (value: number): void => { const $bytes = $gdSpbFloat32Bytes(value); if ($state.big) $bytes.reverse(); for (const $byte of $bytes) $writeByte($byte); };",
        "  const $writeFloat64 = (value: number): void => { const $bytes = $gdSpbDoubleBytes(value); if ($state.big) $bytes.reverse(); for (const $byte of $bytes) $writeByte($byte); };",
        "  const $writeFloat16 = (value: number): void => { $writeUint($gdSpbHalfBits(value), 2); };",
        "  const $readFloat32 = (): number => { const $bytes: number[] = []; for (let $i = 0; $i < 4; $i += 1) $bytes.push($readByte()); if ($state.big) $bytes.reverse(); const $b0 = $bytes[0] ?? 0; const $b1 = $bytes[1] ?? 0; const $b2 = $bytes[2] ?? 0; const $b3 = $bytes[3] ?? 0; const $negative = ($b3 & 0x80) !== 0; const $exponent = (($b3 & 0x7f) << 1) | ($b2 >>> 7); const $fraction = (($b2 & 0x7f) << 16) | ($b1 << 8) | $b0; let $value = 0; if ($exponent === 0xff) $value = $fraction === 0 ? Number.POSITIVE_INFINITY : Number.NaN; else if ($exponent === 0) $value = $fraction * Math.pow(2, -149); else $value = (1 + $fraction / 8388608) * Math.pow(2, $exponent - 127); return $negative ? -$value : $value; };",
        "  const $readFloat64 = (): number => { const $bytes: number[] = []; for (let $i = 0; $i < 8; $i += 1) $bytes.push($readByte()); if ($state.big) $bytes.reverse(); const $low = ((($bytes[0] ?? 0)) | (($bytes[1] ?? 0) << 8) | (($bytes[2] ?? 0) << 16) | (($bytes[3] ?? 0) << 24)) >>> 0; const $high = ((($bytes[4] ?? 0)) | (($bytes[5] ?? 0) << 8) | (($bytes[6] ?? 0) << 16) | (($bytes[7] ?? 0) << 24)) >>> 0; const $negative = ($high >>> 31) === 1; const $exponent = ($high >>> 20) & 0x7ff; const $fraction = ($high & 0xfffff) * 4294967296 + $low; let $value = 0; if ($exponent === 0x7ff) $value = $fraction === 0 ? Number.POSITIVE_INFINITY : Number.NaN; else if ($exponent === 0) $value = $fraction * Math.pow(2, -1074); else $value = (1 + $fraction / 4503599627370496) * Math.pow(2, $exponent - 1023); return $negative ? -$value : $value; };",
        "  const $readStringBytes = (count: number): string => { const $bytes: number[] = []; const $n = Math.max(0, Math.trunc(count)); for (let $i = 0; $i < $n; $i += 1) $bytes.push($readByte()); const $zero = $bytes.indexOf(0); return $gdSpbDecodeUtf8($zero < 0 ? $bytes : $bytes.slice(0, $zero)); };",
        "  const $readString = (explicit: number): string => { if (explicit >= 0) return $readStringBytes(explicit); const $length = $readUint(4); return $readStringBytes($length); };",
        "  const $writeAsciiString = (text: string): void => { const $bytes: number[] = []; for (let $i = 0; $i < text.length; $i += 1) { const $code = text.charCodeAt($i); $bytes.push($code < 128 ? $code : 32); } $writeUint($bytes.length, 4); for (const $byte of $bytes) $writeByte($byte); };",
        "  const $writeUtf8String = (text: string): void => { const $bytes = $gdSpbEncodeUtf8(text); $writeUint($bytes.length, 4); for (const $byte of $bytes) $writeByte($byte); };",
        "  const $packed = (bytes: readonly number[]): Variant => ({ kind: 'packed', packedKind: 'byte', value: new GdPackedByteArray(bytes) } as never as Variant);",
        "  const $dataResult = (error: number, bytes: readonly number[]): Variant => ({ kind: 'array', value: new GdArray([variantInt(error), $packed(bytes)], 'Variant') } as never as Variant);",
        "  const $wrapper = {",
        "    seek: (_host: Host, position: number): void => { const $next = Math.trunc(position); if ($next >= 0 && $next <= $state.data.length) $state.pos = $next; },",
        "    get_size: (_host: Host): number => $state.data.length,",
        "    get_position: (_host: Host): number => $state.pos,",
        "    resize: (_host: Host, size: number): void => { const $next = Math.max(0, Math.trunc(size)); if ($next < $state.data.length) $state.data.length = $next; else while ($state.data.length < $next) $state.data.push(0); },",
        "    set_data_array: (_host: Host, data: GdPackedByteArray): void => { $state.data = [...data.values()]; $state.pos = 0; },",
        "    get_data_array: (_host: Host): Variant => $packed($state.data),",
        "    clear: (_host: Host): void => { $state.data = []; $state.pos = 0; },",
        "    duplicate: (_host: Host): Variant => { const $copy = $gdStreamPeerBufferNew(); const $object = ($copy as never as { $object?: { set_data_array: (_h: Host, data: GdPackedByteArray) => void } }).$object; if ($object !== undefined) $object.set_data_array(_host, new GdPackedByteArray($state.data)); return $copy; },",
        "    set_big_endian: (_host: Host, enable: boolean): void => { $state.big = Boolean(enable); },",
        "    is_big_endian_enabled: (_host: Host): boolean => $state.big,",
        "    put_data: (_host: Host, data: GdPackedByteArray): number => { for (const $byte of data.values()) $writeByte($byte); return 0; },",
        "    put_partial_data: (_host: Host, data: GdPackedByteArray): Variant => { const $bytes = data.values(); for (const $byte of $bytes) $writeByte($byte); return ({ kind: 'array', value: new GdArray([variantInt(0), variantInt($bytes.length)], 'Variant') } as never as Variant); },",
        "    get_data: (_host: Host, bytes: number): Variant => { const $count = Math.max(0, Math.trunc(bytes)); if ($state.pos + $count > $state.data.length) return $dataResult(31, []); const $slice = $state.data.slice($state.pos, $state.pos + $count); $state.pos += $count; return $dataResult(0, $slice); },",
        "    get_partial_data: (_host: Host, bytes: number): Variant => { const $count = Math.max(0, Math.trunc(bytes)); const $available = Math.max(0, $state.data.length - $state.pos); const $take = Math.min($count, $available); const $slice = $state.data.slice($state.pos, $state.pos + $take); $state.pos += $take; return $dataResult(0, $slice); },",
        "    get_available_bytes: (_host: Host): number => Math.max(0, $state.data.length - $state.pos),",
        "    put_8: (_host: Host, value: number): void => { $writeByte(Math.trunc(value)); },",
        "    put_u8: (_host: Host, value: number): void => { $writeByte(Math.trunc(value)); },",
        "    put_16: (_host: Host, value: number): void => { $writeUint(Math.trunc(value), 2); },",
        "    put_u16: (_host: Host, value: number): void => { $writeUint(Math.trunc(value), 2); },",
        "    put_32: (_host: Host, value: number): void => { $writeUint(Math.trunc(value), 4); },",
        "    put_u32: (_host: Host, value: number): void => { $writeUint(Math.trunc(value), 4); },",
        "    put_64: (_host: Host, value: number): void => { $writeU64(value); },",
        "    put_u64: (_host: Host, value: number): void => { $writeU64(value); },",
        "    put_half: (_host: Host, value: number): void => { $writeFloat16(value); },",
        "    put_float: (_host: Host, value: number): void => { $writeFloat32(value); },",
        "    put_double: (_host: Host, value: number): void => { $writeFloat64(value); },",
        "    put_string: (_host: Host, value: string): void => { $writeAsciiString(value); },",
        "    put_utf8_string: (_host: Host, value: string): void => { $writeUtf8String(value); },",
        "    get_8: (_host: Host): number => { const $value = $readUint(1); return $value >= 128 ? $value - 256 : $value; },",
        "    get_u8: (_host: Host): number => $readUint(1),",
        "    get_16: (_host: Host): number => { const $value = $readUint(2); return $value >= 32768 ? $value - 65536 : $value; },",
        "    get_u16: (_host: Host): number => $readUint(2),",
        "    get_32: (_host: Host): number => { const $value = $readUint(4); return $value >= 2147483648 ? $value - 4294967296 : $value; },",
        "    get_u32: (_host: Host): number => $readUint(4),",
        "    get_64: (_host: Host): number => $readU64(true),",
        "    get_u64: (_host: Host): number => $readU64(false),",
        "    get_half: (_host: Host): Variant => variantFloat($gdSpbHalfToFloat($readUint(2))),",
        "    get_float: (_host: Host): Variant => variantFloat($readFloat32()),",
        "    get_double: (_host: Host): Variant => variantFloat($readFloat64()),",
        "    get_string: (_host: Host, bytes: number = -1): string => $readString(bytes),",
        "    get_utf8_string: (_host: Host, bytes: number = -1): string => $readString(bytes),",
        "    put_var_data: (_host: Host, bytes: readonly number[]): void => { $writeUint(bytes.length, 4); for (const $byte of bytes) $writeByte($byte); },",
        "    get_var: (_host: Host, allowObjects: boolean = false): Variant => { void allowObjects; const $length = $readUint(4); const $bytes: number[] = []; for (let $i = 0; $i < $length; $i += 1) $bytes.push($readByte()); return gdBytesToVar(new GdPackedByteArray($bytes)); },",
        "    has_method: (_host: Host, name: string): boolean => ['seek', 'get_size', 'get_position', 'resize', 'set_data_array', 'get_data_array', 'clear', 'duplicate', 'set_big_endian', 'is_big_endian_enabled', 'put_data', 'put_partial_data', 'get_data', 'get_partial_data', 'get_available_bytes', 'put_8', 'put_u8', 'put_16', 'put_u16', 'put_32', 'put_u32', 'put_64', 'put_u64', 'put_half', 'put_float', 'put_double', 'put_string', 'put_utf8_string', 'get_8', 'get_u8', 'get_16', 'get_u16', 'get_32', 'get_u32', 'get_64', 'get_u64', 'get_half', 'get_float', 'get_double', 'get_string', 'get_utf8_string', 'put_var', 'get_var', 'has_method'].includes(name),",
        "  };",
        "  return ({ kind: 'json', printValue: '<StreamPeerBuffer#-1>', jsonValue: 'null', rawValue: null, $variantType: 'object', $typeCode: 24, $object: $wrapper } as never as Variant);",
        "}",
        "",
      ]
    : [];
  const streamPeerBufferVarHelper = sets.streamPeerBufferVarHelper
    ? [
        "function $gdStreamPeerBufferPutVar(host: Host, receiver: Variant, kindSpec: string, fullObjects: object | number | string | boolean | null | undefined, value: object | number | string | boolean | null | undefined): void {",
        "  void fullObjects;",
        "  const $meta = receiver as never as { $variantType?: string; $object?: { put_var_data?: (host: Host, bytes: readonly number[]) => void } };",
        "  if ($meta.$variantType !== 'object' || $meta.$object === undefined || typeof $meta.$object.put_var_data !== 'function') throw new Error(\"Invalid method 'put_var' on Variant\");",
        "  $meta.$object.put_var_data(host, gdVarToBytes(value, kindSpec));",
        "}",
        "",
      ]
    : [];
  const base64EncodeHelper = sets.base64EncodeHelper
    ? [
        "function $gdBase64EncodeBytes(bytes: readonly number[]): string {",
        "  const $alphabet = \"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/\";",
        "  let $out = \"\";",
        "  for (let $i = 0; $i < bytes.length; $i += 3) {",
        "    const $b0 = bytes[$i] ?? 0;",
        "    const $has1 = $i + 1 < bytes.length;",
        "    const $b1 = bytes[$i + 1] ?? 0;",
        "    const $has2 = $i + 2 < bytes.length;",
        "    const $b2 = bytes[$i + 2] ?? 0;",
        "    $out += $alphabet.charAt($b0 >> 2);",
        "    $out += $alphabet.charAt((($b0 & 3) << 4) | ($b1 >> 4));",
        "    $out += $has1 ? $alphabet.charAt((($b1 & 15) << 2) | ($b2 >> 6)) : \"=\";",
        "    $out += $has2 ? $alphabet.charAt($b2 & 63) : \"=\";",
        "  }",
        "  return $out;",
        "}",
        "",
      ]
    : [];
  const base64DecodeHelper = sets.base64DecodeHelper
    ? [
        "function $gdBase64DecodeBytes(text: string): number[] {",
        "  const $alphabet = \"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/\";",
        "  const $out: number[] = [];",
        "  let $buffer = 0;",
        "  let $bits = 0;",
        "  for (let $i = 0; $i < text.length; $i += 1) {",
        "    const $ch = text.charAt($i);",
        "    if ($ch === \"=\") break;",
        "    const $value = $alphabet.indexOf($ch);",
        "    if ($value < 0) return [];",
        "    $buffer = ($buffer << 6) | $value;",
        "    $bits += 6;",
        "    if ($bits >= 8) {",
        "      $bits -= 8;",
        "      $out.push(($buffer >> $bits) & 255);",
        "    }",
        "  }",
        "  return $out;",
        "}",
        "",
      ]
    : [];
  const timeStringHelpers = sets.timeStringHelpers
    ? [
        "function $gdTimeSplitInts(value: string, delimiter: string): number[] {",
        "  const $parts = value.split(delimiter).filter((part) => part !== \"\");",
        "  const $result: number[] = [];",
        "  for (const $part of $parts) $result.push($gdStringToInt($part));",
        "  return $result;",
        "}",
        "function $gdTimeParseIso(datetime: string): { ok: boolean; year: number; month: number; day: number; hour: number; minute: number; second: number } {",
        "  let $year = 1970;",
        "  let $month = 1;",
        "  let $day = 1;",
        "  let $hour = 0;",
        "  let $minute = 0;",
        "  let $second = 0;",
        "  let $hasDate = false;",
        "  let $hasTime = false;",
        "  let $date = \"\";",
        "  let $time = \"\";",
        "  const $fail = { ok: false, year: $year, month: $month, day: $day, hour: $hour, minute: $minute, second: $second };",
        "  const $tpos = datetime.indexOf(\"T\");",
        "  const $spos = datetime.indexOf(\" \");",
        "  if ($tpos > 0) {",
        "    $hasDate = true;",
        "    $hasTime = true;",
        "    const $parts = datetime.split(\"T\");",
        "    if ($parts.length < 2) return $fail;",
        "    $date = $parts[0] ?? \"\";",
        "    $time = $parts[1] ?? \"\";",
        "  } else if ($spos > 0) {",
        "    $hasDate = true;",
        "    $hasTime = true;",
        "    const $parts = datetime.split(\" \");",
        "    if ($parts.length < 2) return $fail;",
        "    $date = $parts[0] ?? \"\";",
        "    $time = $parts[1] ?? \"\";",
        "  } else if (datetime.indexOf(\"-\", 1) > 0) {",
        "    $hasDate = true;",
        "    $date = datetime;",
        "  } else if (datetime.indexOf(\":\") > 0) {",
        "    $hasTime = true;",
        "    $time = datetime;",
        "  }",
        "  if ($hasDate) {",
        "    const $parts = $gdTimeSplitInts($date, \"-\");",
        "    if ($parts.length < 3) return $fail;",
        "    $year = $parts[0] ?? 0;",
        "    $month = $parts[1] ?? 0;",
        "    $day = $parts[2] ?? 0;",
        "    if (datetime.startsWith(\"-\")) $year = -$year;",
        "  }",
        "  if ($hasTime) {",
        "    const $parts = $gdTimeSplitInts($time, \":\");",
        "    if ($parts.length < 3) return $fail;",
        "    $hour = $parts[0] ?? 0;",
        "    $minute = $parts[1] ?? 0;",
        "    $second = $parts[2] ?? 0;",
        "  }",
        "  return { ok: true, year: $year, month: $month, day: $day, hour: $hour, minute: $minute, second: $second };",
        "}",
        "function $gdTimeLeap(year: number): boolean {",
        "  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);",
        "}",
        "function $gdTimeMonthDays(year: number, month: number): number {",
        "  const $normal = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];",
        "  const $leap = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];",
        "  if (month < 1 || month > 12) return 0;",
        "  return ($gdTimeLeap(year) ? $leap : $normal)[month - 1] ?? 0;",
        "}",
        "function $gdTimeValid(year: number, month: number, day: number, hour: number, minute: number, second: number): boolean {",
        "  if (month === 0 || month < 0 || month > 12) return false;",
        "  if (hour > 23 || hour < 0) return false;",
        "  if (minute > 59 || minute < 0) return false;",
        "  if (second > 59 || second < 0) return false;",
        "  if (day === 0 || day < 0) return false;",
        "  return day <= $gdTimeMonthDays(year, month);",
        "}",
        "function $gdTimeYearDays(year: number): number {",
        "  if (year > 0) {",
        "    const $previous = year - 1;",
        "    return year * 365 + 1 + (Math.trunc($previous / 4) - Math.trunc($previous / 100) + Math.trunc($previous / 400));",
        "  }",
        "  return year * 365 + Math.trunc(year / 4) - Math.trunc(year / 100) + Math.trunc(year / 400);",
        "}",
        "function $gdTimeDayNumber(year: number, month: number, day: number): number {",
        "  let $dayNumber = day - 1;",
        "  for (let $i = 0; $i < month - 1; $i += 1) {",
        "    const $normal = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];",
        "    const $leap = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];",
        "    $dayNumber += ($gdTimeLeap(year) ? $leap : $normal)[$i] ?? 0;",
        "  }",
        "  $dayNumber += $gdTimeYearDays(year) - $gdTimeYearDays(1970);",
        "  return $dayNumber;",
        "}",
        "function $gdTimeWeekday(year: number, month: number, day: number): number {",
        "  const $dayNumber = $gdTimeDayNumber(year, month, day);",
        "  return (($dayNumber + 4) % 7 + 7) % 7;",
        "}",
        "function $gdTimeUnixFromString(datetime: string): number {",
        "  const $p = $gdTimeParseIso(datetime);",
        "  if (!$p.ok) return -1;",
        "  if (!$gdTimeValid($p.year, $p.month, $p.day, $p.hour, $p.minute, $p.second)) return 0;",
        "  return $gdTimeDayNumber($p.year, $p.month, $p.day) * 86400 + $p.hour * 3600 + $p.minute * 60 + $p.second;",
        "}",
        "function $gdTimeDatetimeDictFromString(datetime: string, weekday: boolean): GdDict {",
        "  const $p = $gdTimeParseIso(datetime);",
        "  if (!$p.ok) return new GdDict([], \"int\");",
        "  const $entries: [string, number][] = [[\"year\", $p.year], [\"month\", $p.month], [\"day\", $p.day]];",
        "  if (weekday) $entries.push([\"weekday\", $gdTimeWeekday($p.year, $p.month, $p.day)]);",
        "  $entries.push([\"hour\", $p.hour], [\"minute\", $p.minute], [\"second\", $p.second]);",
        "  return new GdDict($entries, \"int\");",
        "}",
        "function $gdTimeDictNumber(dict: GdDict, key: string, fallback: number): number {",
        "  if (!dict.has(key)) return fallback;",
        "  const $value = dict.get(key);",
        "  if (typeof $value === \"number\") return Math.trunc($value);",
        "  if (typeof $value === \"string\") return $gdStringToInt($value);",
        "  if (typeof $value === \"boolean\") return $value ? 1 : 0;",
        "  return 0;",
        "}",
        "function $gdTimeDatetimeStringFromDict(datetime: GdDict, useSpace: boolean): string {",
        "  if (datetime.isEmpty()) return \"\";",
        "  const $year = $gdTimeDictNumber(datetime, \"year\", 1970);",
        "  const $month = $gdTimeDictNumber(datetime, \"month\", 1);",
        "  const $day = $gdTimeDictNumber(datetime, \"day\", 1);",
        "  const $hour = $gdTimeDictNumber(datetime, \"hour\", 0);",
        "  const $minute = $gdTimeDictNumber(datetime, \"minute\", 0);",
        "  const $second = $gdTimeDictNumber(datetime, \"second\", 0);",
        "  if (!$gdTimeValid($year, $month, $day, $hour, $minute, $second)) return \"\";",
        "  const $pad = (value: number, width: number): string => (value < 0 ? \"-\" + String(-value).padStart(width - 1, \"0\") : String(value).padStart(width, \"0\"));",
        "  const $separator = useSpace ? \" \" : \"T\";",
        "  return $pad($year, 4) + \"-\" + $pad($month, 2) + \"-\" + $pad($day, 2) + $separator + $pad($hour, 2) + \":\" + $pad($minute, 2) + \":\" + $pad($second, 2);",
        "}",
        "function $gdTimeOffsetString(minutes: number): string {",
        "  const $value = Math.trunc(minutes);",
        "  const $negative = $value < 0;",
        "  const $absolute = Math.abs($value);",
        "  const $hours = Math.trunc($absolute / 60);",
        "  const $remainder = $absolute % 60;",
        "  return ($negative ? \"-\" : \"+\") + String($hours).padStart(2, \"0\") + \":\" + String($remainder).padStart(2, \"0\");",
        "}",
      ]
    : [];
  const deferredCallHelper = sets.deferredCallHelper
    ? [
        "const $gdDeferredCalls: (() => void)[] = [];",
        "let $gdDeferredIndex = 0;",
        "function $gdDeferCall(callback: () => void): void {",
        "  $gdDeferredCalls.push(callback);",
        "}",
        "function $gdFlushDeferred(): void {",
        "  while ($gdDeferredIndex < $gdDeferredCalls.length) {",
        "    const $callback = $gdDeferredCalls[$gdDeferredIndex];",
        "    $gdDeferredIndex += 1;",
        "    if ($callback !== undefined) $callback();",
        "  }",
        "}",
        "",
      ]
    : [];
  const weakRefHelper = sets.weakRefHelper
    ? [
        "function $gdWeakRef(value: Variant): Variant {",
        "  let $target: object | null = null;",
        "  if (value.kind === \"json\") {",
        "    const $meta = value as never as { $variantType?: string; $object?: object; $scriptNull?: boolean };",
        "    if ($meta.$variantType === \"object\" && $meta.$object !== undefined && $meta.$scriptNull !== true) $target = $meta.$object;",
        "  }",
        "  const $isNull = value.kind === \"null\" || (value.kind === \"json\" && (value as never as { $scriptNull?: boolean }).$scriptNull === true);",
        "  if (!$isNull && $target === null) return variantNull();",
        "  const $wrapper = { get_ref: (): object | null => $target };",
        "  return ({ kind: \"json\", printValue: \"<WeakRef#-\" + String($godotObjectId($wrapper)) + \">\", jsonValue: \"null\", rawValue: null, $variantType: \"object\", $typeCode: 24, $object: $wrapper } as never as Variant);",
        "}",
        "",
      ]
    : [];
  const isInstanceValidHelper = sets.isInstanceValidHelper
    ? [
        "function $gdIsInstanceValid(value: Variant): boolean {",
        "  if (value.kind !== \"json\") return false;",
        "  const $meta = value as never as { $variantType?: string; $object?: object; $scriptNull?: boolean };",
        "  return $meta.$variantType === \"object\" && $meta.$object !== undefined && $meta.$scriptNull !== true;",
        "}",
        "",
      ]
    : [];
  const errorStringHelper = sets.errorStringHelper
    ? [
        "const $gdErrorStrings: readonly string[] = [",
        "  \"OK\",",
        "  \"Failed\",",
        "  \"Unavailable\",",
        "  \"Unconfigured\",",
        "  \"Unauthorized\",",
        "  \"Parameter out of range\",",
        "  \"Out of memory\",",
        "  \"File not found\",",
        "  \"File: Bad drive\",",
        "  \"File: Bad path\",",
        "  \"File: Permission denied\",",
        "  \"File already in use\",",
        "  \"Can't open file\",",
        "  \"Can't write file\",",
        "  \"Can't read file\",",
        "  \"File unrecognized\",",
        "  \"File corrupt\",",
        "  \"Missing dependencies for file\",",
        "  \"End of file\",",
        "  \"Can't open\",",
        "  \"Can't create\",",
        "  \"Query failed\",",
        "  \"Already in use\",",
        "  \"Locked\",",
        "  \"Timeout\",",
        "  \"Can't connect\",",
        "  \"Can't resolve\",",
        "  \"Connection error\",",
        "  \"Can't acquire resource\",",
        "  \"Can't fork\",",
        "  \"Invalid data\",",
        "  \"Invalid parameter\",",
        "  \"Already exists\",",
        "  \"Does not exist\",",
        "  \"Can't read database\",",
        "  \"Can't write database\",",
        "  \"Compilation failed\",",
        "  \"Method not found\",",
        "  \"Link failed\",",
        "  \"Script failed\",",
        "  \"Cyclic link detected\",",
        "  \"Invalid declaration\",",
        "  \"Duplicate symbol\",",
        "  \"Parse error\",",
        "  \"Busy\",",
        "  \"Skip\",",
        "  \"Help\",",
        "  \"Bug\",",
        "  \"Printer on fire\"",
        "];",
        "function $gdErrorString(code: number): string {",
        "  return $gdErrorStrings[code] ?? \"(invalid error code)\";",
        "}",
        "",
      ]
    : [];
  const randFromSeedHelper = sets.randFromSeedHelper
    ? [
        "function $gdRandFromSeed(seed: number): number {",
        "  const $mask = (1n << 64n) - 1n;",
        "  const $multiplier = 6364136223846793005n;",
        "  const $increment = ((1442695040888963407n << 1n) | 1n) & $mask;",
        "  let $state = (0n * $multiplier + $increment) & $mask;",
        "  $state = ($state + (BigInt(Math.trunc(seed)) & $mask)) & $mask;",
        "  $state = ($state * $multiplier + $increment) & $mask;",
        "  const $old = $state;",
        "  const $xorshifted = Number(((($old >> 18n) ^ $old) >> 27n) & 0xffffffffn);",
        "  const $rotation = Number(($old >> 59n) & 0x1fn);",
        "  return (($xorshifted >>> $rotation) | ($xorshifted << ((-$rotation) & 31))) >>> 0;",
        "}",
        "",
      ]
    : [];
  const stringConversionHelpers = [
    ...(sets.stringToIntHelper
      ? [
          "function $gdStringToInt(text: string): number {",
          "  if (text.length === 0) return 0;",
          "  const $dot = text.indexOf(\".\");",
          "  const $end = $dot >= 0 ? $dot : text.length;",
          "  let $integer = 0;",
          "  let $positive = true;",
          "  for (let $i = 0; $i < $end; $i += 1) {",
          "    const $c = text.charCodeAt($i);",
          "    if ($c >= 48 && $c <= 57) {",
          "      $integer = $integer * 10 + ($c - 48);",
          "    } else if ($integer === 0 && $c === 45) {",
          "      $positive = !$positive;",
          "    }",
          "  }",
          "  return $positive ? $integer : -$integer;",
          "}",
          "",
        ]
      : []),
    ...(sets.stringToFloatHelper
      ? [
          "function $gdStringToFloat(text: string): number {",
          "  const $match = /^[ \\t\\n]*([+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)(?:[eE][+-]?[0-9]+)?)/.exec(text);",
          "  if ($match === null) return 0;",
          "  return Number($match[1]);",
          "}",
          "",
        ]
      : []),
  ];
  const nodePathHashHelpers = sets.nodePathHashHelper
    ? [
        "function $gdNodePathStringHash(text: string): number {",
        "  let hash = 5381 >>> 0;",
        "  for (const char of text) {",
        "    const code = char.codePointAt(0) ?? 0;",
        "    hash = (Math.imul(hash, 33) + code) >>> 0;",
        "  }",
        "  return hash;",
        "}",
        "function $gdNodePathHash(path: string): number {",
        "  if (path === \"\") return 0;",
        "  const absolute = path.startsWith(\"/\");",
        "  const colon = path.indexOf(\":\");",
        "  const namePart = colon < 0 ? path : path.slice(0, colon);",
        "  const subPart = colon < 0 ? \"\" : path.slice(colon + 1);",
        "  const names = namePart.split(\"/\").filter((item) => item !== \"\");",
        "  const subnames = subPart === \"\" ? [] : subPart.split(\":\").filter((item) => item !== \"\");",
        "  if (names.length === 0 && subnames.length === 0 && !absolute) return 0;",
        "  const h1 = $gdNodePathStringHash(names.join(\"/\"));",
        "  const h2 = $gdNodePathStringHash(subnames.join(\":\"));",
        "  let value = (BigInt(h1) << 32n) | BigInt(h2);",
        "  value = BigInt.asUintN(64, (~value) + (value << 18n));",
        "  value ^= value >> 31n;",
        "  value = BigInt.asUintN(64, value * 21n);",
        "  value ^= value >> 11n;",
        "  value = BigInt.asUintN(64, value + (value << 6n));",
        "  value ^= value >> 22n;",
        "  const hash = Number(value & 0xffffffffn) >>> 0;",
        "  return absolute ? hash : (~hash) >>> 0;",
        "}",
        "",
      ]
    : [];
  const nodePathHelpers = sets.nodePathHelpers
    ? [
        "function $npParse(path: string): { names: string[]; subnames: string[]; absolute: boolean } {",
        "  const absolute = path.startsWith(\"/\");",
        "  const colon = path.indexOf(\":\");",
        "  const namePart = colon < 0 ? path : path.slice(0, colon);",
        "  const subPart = colon < 0 ? \"\" : path.slice(colon + 1);",
        "  const names = namePart.split(\"/\").filter((item) => item !== \"\");",
        "  const subnames = subPart === \"\" ? [] : subPart.split(\":\").filter((item) => item !== \"\");",
        "  return { names, subnames, absolute };",
        "}",
        "function $npNameCount(path: string): number { return $npParse(path).names.length; }",
        "function $npSubnameCount(path: string): number { return $npParse(path).subnames.length; }",
        "function $npName(path: string, index: number): string {",
        "  const names = $npParse(path).names;",
        "  return index >= 0 && index < names.length ? (names[index] ?? \"\") : \"\";",
        "}",
        "function $npSubname(path: string, index: number): string {",
        "  const subnames = $npParse(path).subnames;",
        "  return index >= 0 && index < subnames.length ? (subnames[index] ?? \"\") : \"\";",
        "}",
        "function $npConcatenatedNames(path: string): string { return $npParse(path).names.join(\"/\"); }",
        "function $npConcatenatedSubnames(path: string): string { return $npParse(path).subnames.join(\":\"); }",
        "function $npIsAbsolute(path: string): boolean { return path.startsWith(\"/\"); }",
        "function $npIsEmpty(path: string): boolean {",
        "  const parsed = $npParse(path);",
        "  return parsed.names.length === 0 && parsed.subnames.length === 0 && !parsed.absolute;",
        "}",
        "function $npSlice(path: string, begin: number, end: number): string {",
        "  const parsed = $npParse(path);",
        "  const names = parsed.names;",
        "  const subnames = parsed.subnames;",
        "  const total = names.length + subnames.length;",
        "  const normalize = (index: number): number => (index < 0 ? total + index : index);",
        "  const start = Math.max(0, Math.min(total, normalize(begin)));",
        "  const stop = Math.max(start, Math.min(total, normalize(end)));",
        "  const selected = [...names, ...subnames].slice(start, stop);",
        "  const nameCountInSlice = Math.max(0, Math.min(stop, names.length) - start);",
        "  const selectedNames = nameCountInSlice > 0 ? selected.slice(0, nameCountInSlice) : [];",
        "  const selectedSubs = selected.slice(nameCountInSlice);",
        "  const prefix = parsed.absolute && start === 0 && selectedNames.length > 0 ? \"/\" : \"\";",
        "  const namePart = prefix + selectedNames.join(\"/\");",
        "  const subPart = selectedSubs.join(\":\");",
        "  if (subPart === \"\") return namePart;",
        "  return `${namePart}:${subPart}`;",
        "}",
        "function $npPropertyPath(path: string): string {",
        "  if (path === \"\") return \"\";",
        "  if (path.startsWith(\":\")) return path;",
        "  return \":\" + path.replace(/^\\/+/, \"\");",
        "}",
        "",
      ]
    : [];
  const programSignalOwner = program.signals.length > 0 || sets.scriptSelfHelper
    ? ["const $scriptSelf: object = {};", ""]
    : [];
  const programSignals = program.signals.map(
    (signal) => `const ${signal.name}: $GdSignal = new $GdSignal(${JSON.stringify(signal.name)}, $scriptSelf);`,
  );
  const scriptVarDeclarations = (program.scriptVars ?? []).map(
    (variable) => `let ${variable.name}: ${emitType(variable.type, variable.container)};`,
  );
  setCurrentFunctionContext("_initialize");
  const scriptVarInitializers = (program.scriptVars ?? [])
    .filter((variable): variable is typeof variable & { initializer: NonNullable<typeof variable.initializer> } => variable.initializer !== undefined)
    .map((variable) => `  ${variable.name} = ${emitExpression(variable.initializer)};`);
  const classStaticInitCalls = program.classes
    .filter((declaration) => declaration.methods.some((method) => method.name === "_static_init" && method.static === true))
    .map((declaration) => `  ${declaration.name}._static_init(host);`);
  const scriptHasStaticInit = program.functions.some(
    (declaration) => declaration.name === "_static_init" && declaration.static === true,
  );
  let staticInitSplit = 0;
  while (staticInitSplit < program.statements.length) {
    const kind = program.statements[staticInitSplit]?.kind;
    if (kind !== "varDecl" && kind !== "constDecl") break;
    staticInitSplit += 1;
  }
  const statementsBeforeStaticInit = emitStatements(program.statements.slice(0, staticInitSplit), "  ");
  const statementsAfterStaticInit = emitStatements(program.statements.slice(staticInitSplit), "  ");

  return [
    "// generated by gds2js; do not edit",
    runtimeImport,
    ...containerImport,
    "",
    ...signalHelper,
    ...transform2dHelper,
    ...basisHelper,
    ...aabbHelper,
    ...transform3dHelper,
    ...projectionHelper,
    ...programSignalOwner,
    ...programSignals,
    ...(programSignals.length > 0 ? [""] : []),
    ...nodePathHashHelpers,
    ...nodePathHelpers,
    ...padDecimalsHelper,
    ...printRichHelper,
    ...typeConvertHelper,
    ...jsonClassHelper,
    ...streamPeerBufferHelper,
    ...streamPeerBufferVarHelper,
    ...jsonNativeHelper,
    ...jsonStringifyHelper,
    ...dirAccessHelper,
    ...dirIterationHelper,
    ...dirHandleHelper,
    ...dirChangeHelper,
    ...fileAttrHelper,
    ...fileBinaryHelper,
    ...fileStaticBytesHelper,
    ...fileVarHelper,
    ...filePascalHelper,
    ...osStateHelper,
    ...engineStateHelper,
    ...engineMetadataHelper,
    ...osMemoryHelper,
    ...osKeycodeHelper,
    ...projectSettingsHelper,
    ...projectSettingsPathHelper,
    ...projectSettingsGlobalizeHelper,
    ...projectSettingsLocalizeHelper,
    ...nodeMethodListHelper,
    ...sceneNodeHelper,
    ...resourceLoaderHelper,
    ...resourceLoaderDependenciesHelper,
    ...resourceLoaderLoadHelper,
    ...resourceLoaderThreadHelper,
    ...resourceUidBaseHelper,
    ...resourceUidRegistryHelper,
    ...resourceUidMetadataHelper,
    ...resourceUidHelper,
    ...resourceLoaderUidHelper,
    ...osEnvHelper,
    ...base64EncodeHelper,
    ...base64DecodeHelper,
    ...timeStringHelpers,
    ...deferredCallHelper,
    ...weakRefHelper,
    ...isInstanceValidHelper,
    ...ridAllocateHelper,
    ...ridFromInt64Helper,
    ...errorStringHelper,
    ...randFromSeedHelper,
    ...stringConversionHelpers,
    ...stringFormatHelpers,
    ...variantPackedBoxHelper,
    ...typeStringHelper,
    ...isSameHelper,
    ...variantIterHelpers,
    ...variantMatchHelpers,
    ...compressionHelpers,
    ...variantArithHelpers,
    ...variantInHelpers,
    ...variantTruthHelpers,
    ...variantEqualsValueHelper,
    ...variantDeepEqualsHelper,
    ...dictDeepCopyHelper,
    ...variantOrderHelper,
    ...variantIsTypedArrayHelper,
    ...variantIsTypedDictHelper,
    ...callStackHelper,
    ...pushDiagnosticHelper,
    ...invalidCastHelper,
    ...variantAsArrayHelper,
    ...variantAsDictionaryHelper,
    ...variantTypeCodeHelper,
    ...typedScriptHelper,
    ...variantAsStringNameHelper,
    ...variantAsNodePathHelper,
    ...boxDictKeyHelper,
    ...untypedDictKeyHelpers,
    ...untypedDictBoxKeyHelper,
    ...variantMemberUnwrapHelper,
    ...variantMemberBoxHelper,
    ...variantMemberReadHelper,
    ...variantMemberWriteHelper,
    ...variantMemberCallHelper,
    ...variantIndexReadHelper,
    ...variantIndexWriteHelper,
    ...callableHashHelper,
    ...godotObjectIdHelpers,
    ...variantLenHelper,
    ...dictGetVariantHelper,
    ...variantArrayHelpers,
    ...callableResultHelper,
    ...variantAsIntHelper,
    ...variantAsFloatHelper,
    ...variantAsStringHelper,
    ...variantAsBoolHelper,
    ...variantAsMathHelpers,
    ...variantAsPackedHelpers,
    ...dictMathKeyEncodeHelpers,
    ...dictMathKeyDecodeHelpers,
    ...quotedVariantPrintHelper,
    ...mathKeyDictPrintHelpers,
    ...floatKeyDictPrintHelpers,
    ...packedDictKeyHelpers,
    ...godotObjectFormatHelpers,
    ...objectKeyFormatHelpers,
    ...objectKeyDictPrintHelpers,
    ...typedValueDictPrintHelpers,
    ...typedArrayPrintHelpers,
    ...variantFormatHelpers,
    ...scriptVarDeclarations,
    ...(scriptVarDeclarations.length > 0 ? [""] : []),
    ...enums,
    ...classes,
    ...functions,
    "export function main(host: Host): void {",
    ...(trackCallStack ? ["  $gdPushFrame(\"_initialize\", \"\");", "  try {"] : []),
    ...classStaticInitCalls,
    ...scriptVarInitializers,
    ...statementsBeforeStaticInit,
    ...(scriptHasStaticInit ? ["  _static_init(host);"] : []),
    ...statementsAfterStaticInit,
    ...(trackCallStack ? ["  } finally {", "    $gdPopFrame();", "  }"] : []),
    ...(sets.deferredCallHelper ? ["  $gdFlushDeferred();"] : []),
    "}",
    "",
  ].join("\n");
}

