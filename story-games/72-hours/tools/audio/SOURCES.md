# Where the recordings come from

`build.py` reads them from `tools/audio/sources/` (not in git, about 500 MB; `SOUND_SOURCES` points elsewhere).
To rebuild that folder, put each file below at the path shown. Credits owed are in `public/audio/credits.txt`.

- `com/…`: Wikimedia Commons, page linked in the credits (names have punctuation replaced by `_`).
- `inst/VCSL/…`: github.com/sgossner/VCSL, same path (CC0). `inst/VSCO-2-CE/…`: github.com/sgossner/VSCO-2-CE (CC0).
- `oga/<pack>/…`: opengameart.org/content/<pack>, unpacked (all CC0). Packs with an `un/` folder are archives unpacked into it.
  `cc0-nature-rain-water-ambiences` is short for `cc0-nature-rain-water-ambiences-11-long-field-recordings-·-52-min`, and
  spaces in the names of `gunshots` became `_`.

```
com/404114_felix_blume_toucans_singing_in_the_amazonian_rainforest_brazil.ogg
com/BioAcoustica_2_howler_cuevas_short.flac
com/Light_Rain_Distant_Thunder_July_5th_2016.wav
com/Night_Chorus_of_Frogs_and_Toads_in_Niger_Delta.ogg
com/Pig_Frogs_10_seconds_220608_2764.wav
com/Rhumphries_rbh_thunder_storm.ogg
com/WWS_VolkswagenBeetle8211engine.ogg
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_A3_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_A4_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_B3_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_C3_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_C4_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_D3_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_D4_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_E3_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_E4_rr1_Main.wav
inst/VCSL/Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/TenRecorder_SusVib_G3_rr1_Main.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_A#2_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_A#3_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_C2_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_C3_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_D1_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_D3_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_E1_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_E3_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_E4_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_F#1_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_F#2_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_F#3_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_G#1_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_G#2_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Folk Harp/EWHarp_Normal_G#3_v2_RR1.wav
inst/VCSL/Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str1_Main_D2_vl2_rr1.wav
inst/VCSL/Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str1_Main_E2_vl2_rr1.wav
inst/VCSL/Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str1_Main_G2_vl2_rr1.wav
inst/VCSL/Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str2_Main_A2_vl2_rr1.wav
inst/VCSL/Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str2_Main_B2_vl2_rr1.wav
inst/VCSL/Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str2_Main_D3_vl2_rr1.wav
inst/VCSL/Chordophones/Composite Chordophones/Strumstick/Finger/Strumstick_Finger_Str3_Main_E3_vl2_rr1.wav
inst/VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_B3_k12_vl3_rr2.wav
inst/VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_B3_k3_vl3_rr2.wav
inst/VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_C#4_k2_vl3_rr2.wav
inst/VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_D#4_k13_vl3_rr2.wav
inst/VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_F#4_k14_vl3_rr2.wav
inst/VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_G#3_k11_vl3_rr2.wav
inst/VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya/Mbira6_Normal_MainSpirit_G#3_k4_vl3_rr2.wav
inst/VCSL/Idiophones/Struck Idiophones/Brake Drum/BrakeDrum1_Bowed_rr2_Mid.wav
inst/VCSL/Idiophones/Struck Idiophones/Claves/Claves1_Hit_v1_rr1_Mid.wav
inst/VCSL/Idiophones/Struck Idiophones/Gong 1/gong_mf.wav
inst/VCSL/Idiophones/Struck Idiophones/Guiro/Guiro_Fast_rr1_Mid.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_B2_med_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_B2_soft_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_C4_med_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_C4_soft_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_F3_med_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_F3_soft_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G2_med_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G2_soft_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Marimba/Marimba_hit_Outrigger_G4_soft_01.wav
inst/VCSL/Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Down_rr1.wav
inst/VCSL/Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Down_rr2.wav
inst/VCSL/Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Up_rr1.wav
inst/VCSL/Idiophones/Struck Idiophones/Shaker, Small/Mid_ShakerDouble_Up_rr2.wav
inst/VCSL/Idiophones/Struck Idiophones/Slit Drum/LogDrumHi_MedM_v2_rr1_Sum.wav
inst/VCSL/Idiophones/Struck Idiophones/Slit Drum/LogDrumLo_MedM_v2_rr1_Sum.wav
inst/VCSL/Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_bow_13.wav
inst/VCSL/Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_cresc_2s.wav
inst/VCSL/Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_cresc_4s.wav
inst/VCSL/Idiophones/Struck Idiophones/Suspended Cymbal 1/susCymb1_cresc_7.5s.wav
inst/VCSL/Idiophones/Struck Idiophones/Vibraphone/Bowed/Vibes_bowed_A2_rr1_Main.wav
inst/VCSL/Idiophones/Struck Idiophones/Vibraphone/Bowed/Vibes_bowed_D4_rr1_Main.wav
inst/VCSL/Idiophones/Struck Idiophones/Vibraphone/Bowed/Vibes_bowed_E3_rr1_Main.wav
inst/VCSL/Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_f.wav
inst/VCSL/Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_ff.wav
inst/VCSL/Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_mf1.wav
inst/VCSL/Membranophones/Struck Membranophones/Bass Drum 2/bassdrum_hit_mf2.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Conga_HitN_v1_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Conga_HitN_v1_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Conga_HitN_v2_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Conga_HitN_v2_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Quinto_HitN_v1_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Quinto_HitN_v1_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Quinto_HitN_v2_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Quinto_HitN_v2_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Tumba_HitN_v1_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Tumba_HitN_v1_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Tumba_HitN_v2_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Conga/Tumba_HitN_v2_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hand_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Frame Drum/HDrumL_HitMuted_v2_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Frame Drum/HDrumL_HitMuted_v2_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v2_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v2_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v3_rr1_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Frame Drum/HDrumL_Hit_v3_rr2_Sum.wav
inst/VCSL/Membranophones/Struck Membranophones/Tom 1/Mallet/TomH_HitM_v3_rr1_Mid.wav
inst/VCSL/Membranophones/Struck Membranophones/Tom 1/Mallet/TomH_HitM_v3_rr2_Mid.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_A2_v1_RR1.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_B1_v1_RR1.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_B1_v1_RR2.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_C1_v1_RR2.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_D2_v1_RR1.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_E1_v1_RR2.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_F2_v1_RR1.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_G1_v1_RR1.wav
inst/VSCO-2-CE/Strings/Cello Section/pizzT/pizzT_G1_v1_RR2.wav
inst/VSCO-2-CE/Strings/Cello Section/susvib/susvib_A2_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/susvib/susvib_B1_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/susvib/susvib_C3_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/susvib/susvib_D2_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/susvib/susvib_E3_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/susvib/susvib_F2_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/susvib/susvib_G1_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/trem/trem_A2_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/trem/trem_C3_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/trem/trem_D2_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/trem/trem_E1_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/trem/trem_E3_v1_1.wav
inst/VSCO-2-CE/Strings/Cello Section/trem/trem_F2_v1_1.wav
inst/VSCO-2-CE/Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_A#0_v1_rr1.wav
inst/VSCO-2-CE/Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_C1_v1_rr1.wav
inst/VSCO-2-CE/Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_D1_v1_rr1.wav
inst/VSCO-2-CE/Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_E1_v1_rr1.wav
inst/VSCO-2-CE/Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_F#0_v1_rr1.wav
inst/VSCO-2-CE/Strings/Solo Contrabass/SusVib/BKCtbss_SusVib_G0_v1_rr1.wav
inst/VSCO-2-CE/Strings/Viola Section/susvib/ViolaEns_susvib_F3_v1_1.wav
inst/VSCO-2-CE/Strings/Viola Section/susvib/ViolaEns_susvib_G2_v1_1.wav
inst/VSCO-2-CE/Strings/Violin Section/susVib/VlnEns_susVib_B2_v1.wav
inst/VSCO-2-CE/Strings/Violin Section/susVib/VlnEns_susVib_D3_v1.wav
inst/VSCO-2-CE/Woodwinds/Flute/susvib/LDFlute_susvib_A3_v1_1.wav
inst/VSCO-2-CE/Woodwinds/Flute/susvib/LDFlute_susvib_C4_v1_1.wav
inst/VSCO-2-CE/Woodwinds/Flute/susvib/LDFlute_susvib_C4_v1_2.wav
inst/VSCO-2-CE/Woodwinds/Flute/susvib/LDFlute_susvib_E3_v1_1.wav
inst/VSCO-2-CE/Woodwinds/Flute/susvib/LDFlute_susvib_E4_v1_2.wav
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/lock_open_01.ogg
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_falling_01.ogg
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_open_01.ogg
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_sheet_03.ogg
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_sheet_05.ogg
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_sheet_06.ogg
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/metal_slam_01.ogg
oga/100-cc0-metal-and-wood-sfx/100-CC0-wood-metal-SFX/wood_misc_06.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/door_01.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/door_02.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/door_close_03.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/explosion.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/key_open_01.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/key_open_02.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/paper_01.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/paper_04.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/slam_02.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/switch_01.ogg
oga/100-cc0-sfx/100-CC0-SFX_0/switch_02.ogg
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle01.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle02.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle03.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle04.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle05.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle06.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle07.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle08.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle09.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle10.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle11.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle12.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle13.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle14.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle15.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle16.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle17.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle18.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle19.flac
oga/20-rustles-dry-leaves/qubodup-rustle/rustle/rustle20.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack01.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack02.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack03.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack04.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack05.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack06.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack07.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack08.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack09.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/crack10.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood03.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood05.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood06.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood08.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood09.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood13.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood14.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood15.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood20.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood23.mp3.flac
oga/35-wooden-crackshitsdestructions/independent_nu_ljudbank-wood_crack_hit_destruction/wood_impact/impactwood24.mp3.flac
oga/40-cc0-water-splash-slime-sfx/un/bubble_01.ogg
oga/40-cc0-water-splash-slime-sfx/un/bubble_02.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_01.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_02.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_03.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_04.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_05.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_06.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_07.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_08.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_09.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_10.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_11.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_12.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_14.ogg
oga/40-cc0-water-splash-slime-sfx/un/splash_15.ogg
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_01.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_02.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_03.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_04.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_05.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_06.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_07.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_08.flac
oga/42-snow-and-gravel-footsteps/corsica_s-walking_in_snow/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_09.flac
oga/5-break-crunch-impacts/independent_nu_ljudbank-break_crunch_impact/impcrunch/impactcrunch01.mp3.flac
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/bookClose.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/bookFlip1.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/bookPlace1.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/bookPlace2.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/chop.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/cloth1.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/cloth3.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/clothBelt.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/creak1.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/creak2.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/creak3.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/drawKnife3.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/handleSmallLeather.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/knifeSlice.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/metalClick.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/metalLatch.ogg
oga/50-rpg-sound-effects/RPGsounds_Kenney/OGG/metalPot1.ogg
oga/68-workshop-sounds/workshop/workshop/workshop - clink.wav
oga/68-workshop-sounds/workshop/workshop/workshop - clink2.wav
oga/68-workshop-sounds/workshop/workshop/workshop - clink3.wav
oga/68-workshop-sounds/workshop/workshop/workshop - dragging metal.wav
oga/68-workshop-sounds/workshop/workshop/workshop - dull ping.wav
oga/68-workshop-sounds/workshop/workshop/workshop - jingle4.wav
oga/68-workshop-sounds/workshop/workshop/workshop - metal clatter.wav
oga/68-workshop-sounds/workshop/workshop/workshop - metal drop 2.wav
oga/68-workshop-sounds/workshop/workshop/workshop - ratchet2.wav
oga/68-workshop-sounds/workshop/workshop/workshop - scrape5.wav
oga/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_glass_breaking_01.ogg
oga/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_glass_breaking_06.ogg
oga/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_metal_falling_01.ogg
oga/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_rock_falling_01.ogg
oga/75-cc0-breaking-falling-hit-sfx/sfx_breaking_and_falling/bfh1_rock_hit_01.ogg
oga/ambient-bird-sounds/birds-isaiah658_0.ogg
oga/bubble-sound-effects/bubbles-loop1-amp.wav
oga/bubble-sound-effects/bubbles-loop2-amp.wav
oga/bubble-sound-effects/bubbles-single1.wav
oga/bubble-sound-effects/bubbles-single2.wav
oga/bubble-sound-effects/bubbles-single3.wav
oga/cc0-nature-rain-water-ambiences/un/AustralWaves_CC0_Ambience_Pack/02_River_High_Flow.mp3
oga/cc0-nature-rain-water-ambiences/un/AustralWaves_CC0_Ambience_Pack/09_Night_River_Crickets_Frogs.mp3
oga/crickets-ambient-noise-loopable/crickets_1.mp3
oga/dog-snarl-grunt-grumble/un/dog/dog-growl.flac
oga/dog-snarl-grunt-grumble/un/dog/dog-grumble.flac
oga/dog-sounds/un/Dog/Dog 2.wav
oga/dog-sounds/un/Dog/Raw/Dog Bark.wav
oga/fire-crackling/fire-1.wav
oga/fireplace-sound-loop/fire.wav
oga/gunshots/22_Magnum.wav
oga/gunshots/22_Pistol.wav
oga/gunshots/Black_Powder.wav
oga/metal-interactions/metal_interactions/metal_interactions/metal_button_press1.wav
oga/metal-interactions/metal_interactions/metal_interactions/metal_button_press2.wav
oga/metal-interactions/metal_interactions/metal_interactions/metal_interaction2.wav
oga/muffled-distant-explosion/NenadSimic%20-%20Muffled%20Distant%20Explosion.wav
oga/ocean-splash/cannon_miss_0.ogg
oga/rain-loopable/Rain%20MP3/2.mp3
oga/sea-and-river-wave-sounds/VistulaShort_0.mp3
oga/water-splash-and-sand-footsteps/splash1_0.wav
oga/water-splash-and-sand-footsteps/splash2_0.wav
oga/water-waves/wave_01_cc0-11505__transitking__wavesound.flac
oga/water-waves/wave_02_cc0-11505__transitking__wavesound.flac
oga/water-waves/wave_03_cc0-11505__transitking__wavesound.flac
oga/water-waves/wave_04_cc0-11505__transitking__wavesound.flac
oga/wind1/wind1.wav
oga/wind1/wind3.wav
oga/wind1/wind4.wav
oga/wood-and-metal-sound-effects-volume-2/wood_and_metal_vol.2_0/wood_and_metal_vol.2/metal8.aif
```
