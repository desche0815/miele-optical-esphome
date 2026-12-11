- interval: 200ms
  then:
    - lambda: |-
        auto &pending = id(log_buffer); if (id(miele_api).is_connected() && !pending.empty()) { size_t end = pending.rfind('\n', 1799); if (end != std::string::npos) { std::string batch = pending.substr(0, end); id(send_csv_batch).execute(batch); pending.erase(0, end + 1); } }
        static uint32_t last=0; if(millis()-last>=2000){last=millis();id(csv_buffer_sensor).publish_state(pending.size());id(csv_dropped_sensor).publish_state(id(log_dropped));}
- interval: 5ms
  then:
    - lambda: |-
        enum Phase{IDLE,SEND_ID,SEND_UNLOCK,SEND_READ,WAIT_RX};
        static Phase phase=IDLE,request=SEND_ID;
        static uint32_t due=0,sent=0,started=0,next_scan=0,scan=0,errors=0,last_rx=0,addr=0,range_end=0,period=3000,quiet_until=0;
        static uint16_t valid=0,packets=0,total=1;
        static bool active=false,single_scan=false,have_next=false,echo=true,eeprom=false,quiet=false;
        static uint8_t block=128,requested=4,received=0,cmd[5]={},rx[48]={};
        static size_t n=0,ri=0,nr=0;
        static uint32_t lo[8],hi[8];
        static uint8_t phase_mask=0,mode_code=0,phase_code=0,subphase_code=0,state_code=0;
        static uint16_t remaining=0,settings_mask=0;
        static uint8_t wash_signature=0,context_a=0,context_b=0,status_bits=0,door_code=255;
        static bool crease_seen=false; static uint32_t crease_last=0;
        static uint8_t settings[56]={};
        const uint32_t now=millis(),timeout=${response_timeout_ms},gap=${ack_gap_ms};
        auto &uart=*id(miele_uart);
        auto ready=[&](uint32_t t){return(int32_t)(now-t)>=0;};
        auto ack=[&](){const uint8_t b=0;uart.write_array(&b,1);};
        auto schedule=[&](Phase p,uint32_t delay_ms){phase=p;due=now+delay_ms;};
        auto finish=[&](bool completed){
        if(completed && !eeprom){
          // Status only from one completed scan. 30E2 takes precedence over stale phase fields.
          if(phase_mask&16)id(rest_seconds).publish_state(remaining);
          if((phase_mask&31)==31){
            // Only classify specific wash/rinse phases when both extra packets
            // match the signatures observed in the complete cotton cycle.
            const bool context_ok=(phase_mask&96)==96;
            const bool mainwash=context_ok && wash_signature==31 && context_a==0 && context_b==0;
            const bool rinse=context_ok && wash_signature==40 && context_a==144 && context_b==51;
            const char *label="Unbekannt";
            // Bit 3 is correlated with motion in the recorded anti-crease phase.
            // Keep the phase across the observed short motor pauses; 30s is a heuristic.
            const bool flusen=(settings_mask&4) && settings[8]==0x30;
            const bool flusen_done=flusen && mode_code==8 && remaining==0;
            const bool end_phase=!flusen_done && state_code==1 && remaining==0;
            const bool closed=(phase_mask&128) && door_code==1;
            if(!end_phase || !closed){crease_seen=false;}
            else if(status_bits&8){crease_seen=true;crease_last=now;}
            else if(crease_seen && uint32_t(now-crease_last)>=30000u){crease_seen=false;}
            if(flusen_done)label="Fertig";
            else if(flusen && mode_code==17 && remaining>0)label="Flusen ausspülen";
            else if(end_phase)label=closed && crease_seen?"Knitterschutz":"Fertig";
            else if(state_code==0 && (mode_code==2||mode_code==3) && phase_code==0)label="Bereit / Programmauswahl";
            else if(mode_code==17 && phase_code==38 && subphase_code==230){
              if(state_code==30)label="Abkühlen";
              else if(state_code>=32 && state_code<=36)label="Trocknen";
              else if(remaining>0 && (state_code==0||state_code==1||state_code==3))label="Übergang zum Trocknen";
            }
            else if(mode_code==5 && remaining>0){
              if(phase_code==4 && subphase_code==50)label="Programmstart";
              else if(phase_code==12 && subphase_code==110)label=mainwash?"Waschen / Zulauf":rinse?"Spülen / Zulauf":"Zulaufphase";
              else if(phase_code==16 && subphase_code==120)label=mainwash?"Hauptwäsche":rinse?"Spülen":"Waschbetrieb";
              else if(phase_code==19 && subphase_code==130 && mainwash)label="Hauptwäsche / Nachlauf";
              else if(phase_code==32 && subphase_code==210)label="Abpumpen";
              else if(phase_code==36 && subphase_code==210)label="Übergang zum Schleudern";
              else if(phase_code==36 && subphase_code==230)label="Schleuderphase";
              else label="Waschbetrieb";
            }
            char codes[150];snprintf(codes,sizeof(codes),"30E2=%u / 334D=%u / 336A=%u / 336E=%u / 334E=%u",(unsigned)state_code,(unsigned)mode_code,(unsigned)phase_code,(unsigned)subphase_code,(unsigned)status_bits);
            if(context_ok){size_t len=strlen(codes);snprintf(codes+len,sizeof(codes)-len," / 32F2=%u / 311D=%u / 311E=%u",(unsigned)wash_signature,(unsigned)context_a,(unsigned)context_b);}
            id(program_phase_text).publish_state(label);id(program_phase_codes).publish_state(codes);
          }
          auto v=[&](uint16_t a){return settings[a-0x3348];};
          auto has=[&](uint16_t a){return (settings_mask & (1u<<((a-0x3348)/4)))!=0;};
          if(has(0x3350)){
            const uint8_t pc=v(0x3350),o=v(0x3353);
            const char *name=nullptr;
            switch(pc){case 1:case 2:name="Baumwolle";break;case 3:name="Pflegeleicht";break;case 0x18:name="Jeans";break;case 8:name="Wolle";break;case 0x31:name="Express 20";break;case 0x17:name="Oberhemden";break;case 0x1F:name="Automatic plus";break;case 0x30:name="Flusen ausspülen";break;case 0x15:name="Pumpen/Schleudern";break;case 0x4C:name="Auffrischen";break;case 0x2F:name="Glätten bügelleicht";break;case 0x2E:name="Lüften warm";break;}
            char unknown[32];if(!name){snprintf(unknown,sizeof(unknown),"Unbekannt (0x%02X)",pc);name=unknown;}
            id(program_name).publish_state(name);id(c_temp).publish_state(v(0x3351));id(spin).publish_state(v(0x3352)*10);
            // Wash extras only meaningful in observed wash-containing modes.
            if(has(0x335C)){
              uint8_t mode=v(0x335D);bool wash=mode==1||mode==3;
              if(wash){id(opt_short).publish_state(!(o&0x40));id(opt_water).publish_state(o&8);id(opt_rinse).publish_state(o&128);id(opt_prewash).publish_state(o&2);id(opt_soak).publish_state(o&1);id(opt_hold).publish_state(o&32);}
              else {id(opt_short).invalidate_state();id(opt_water).invalidate_state();id(opt_rinse).invalidate_state();id(opt_prewash).invalidate_state();id(opt_soak).invalidate_state();id(opt_hold).invalidate_state();}
              if(has(0x3354)){
                if(wash){id(opt_quiet).publish_state(v(0x3354)&64);id(soak_time).publish_state((o&1)?v(0x3357)*5:0);}
                else{id(opt_quiet).invalidate_state();id(soak_time).publish_state(NAN);}
                if(mode==1||mode==2)id(opt_gentle).publish_state(v(0x3354)&128);else id(opt_gentle).invalidate_state();
              }
            }
          }
          if(has(0x335C)){
            uint8_t m=v(0x335D);const char *name=m==1?"Waschen & Trocknen":m==2?"Trocknen":m==3?"Waschen":"Unbekannt";
            id(selected_mode).publish_state(name);
            if(has(0x3358)){
              uint8_t kind=v(0x335A),stage=v(0x335B);
              if(m!=1&&m!=2){id(dry_time).publish_state(NAN);id(dry_stage).publish_state("Nicht gewählt");}
              else if(kind==3){id(dry_time).publish_state(v(0x335C));id(dry_stage).publish_state("Zeittrocknen (keine Stufe)");}
              else {id(dry_time).publish_state(NAN);const char *names[]={"Extratrocken (Kandidat)","Schranktrocken+ (Kandidat)","Schranktrocken (Kandidat)","Bügelfeucht 1 Tropfen (Kandidat)","Bügelfeucht 2 Tropfen (Kandidat)","Mangelfeucht","Glätten+"};
                char unknown[48];snprintf(unknown,sizeof(unknown),"Unbekannt (%u/%u)",kind,stage);id(dry_stage).publish_state(kind==1&&stage<=6?names[stage]:unknown);}
            }
          }
          if(has(0x3360)&&has(0x3364)&&has(0x335C)){
            uint8_t m=v(0x335D);std::string stains;
            if(m==2)stains="Nicht gewählt";
            else if(m==1||m==3){
              const char *names[24]={"Blut","Cola","Ei","Fett","Frucht-/Gemüsesaft","Gemüse","Gras","Kaffee","Kakao","Ketchup","Kragenschmutz","Lippenstift","Make-up","Mayonnaise","Obst","Öl/Schmiere","Rotwein","Sand/Erde","Schokolade","Schweiß","Tee","Urin","Unbekannt (Bit 22)","Unbekannt (Bit 23)"};
              uint32_t bits=uint32_t(v(0x3362))|(uint32_t(v(0x3363))<<8)|(uint32_t(v(0x3364))<<16);
              for(unsigned i=0;i<24;i++)if(bits&(1u<<i)){if(!stains.empty())stains+=", ";stains+=names[i];}
              if(stains.empty())stains="Keine";
              if(stains.size()>220)stains="Mehrere Fleckenarten (siehe CSV)";
            }else stains="Unbekannt";
            id(stain_names).publish_state(stains);
          }
          if(has(0x3368))id(c_load).publish_state(v(0x3368));
        }

        char msg[160];snprintf(msg,sizeof(msg),"valid=%u missing=0 unattempted=%u duration_ms=%lu complete=%u packets=%u",(unsigned)valid,(unsigned)(total-valid),(unsigned long)(now-started),(unsigned)completed,(unsigned)packets);
        id(log_row).execute("END","","",msg);id(valid_sensor).publish_state(valid);id(missing_sensor).publish_state(0);id(progress_sensor).publish_state(valid*100.0f/total);id(comm_status).publish_state(completed?"Scan beendet":"Scan abgebrochen");
        active=false;phase=IDLE;next_scan=started+period;if(ready(next_scan))next_scan=now+250;have_next=completed;
        if(single_scan||!completed){single_scan=false;id(single_scan_requested)=false;have_next=false;id(recorder).turn_off();}
        };
        auto fail=[&](const char *why){
        char a[12],msg[240];snprintf(a,sizeof(a),"0x%04X",(unsigned)(addr+(request==SEND_READ?received:0)));size_t pos=snprintf(msg,sizeof(msg),"cmd=0x%02X reason=%s n=%u rx=",cmd[0],why,(unsigned)n);for(size_t i=0;i<n&&pos+3<sizeof(msg);i++)pos+=snprintf(msg+pos,sizeof(msg)-pos,"%02X ",rx[i]);
        errors++;id(error_sensor).publish_state(errors);id(log_row).execute("ERROR",a,"",msg);quiet_until=now+4000;quiet=true;finish(false);id(comm_status).publish_state(why);
        };
        auto advance=[&](){valid++;addr+=requested;if(addr>=range_end){if(++ri>=nr){finish(true);return;}addr=lo[ri];range_end=hi[ri];}if((valid%16)==0){id(valid_sensor).publish_state(valid);id(progress_sensor).publish_state(valid*100.0f/total);}schedule(SEND_READ,gap);};
        if(phase!=WAIT_RX&&!id(miele_api).is_connected()&&id(recorder).state){id(log_row).execute("LINK_LOST","","","API_not_connected");id(recorder).turn_off();}
        if(!id(recorder).state&&phase!=WAIT_RX){if(active)finish(false);have_next=false;return;}
        if(phase==IDLE){
        if(quiet&&!ready(quiet_until))return;quiet=false;if(have_next&&!ready(next_scan))return;
        if(id(log_buffer).size()>12000){id(comm_status).publish_state("CSV Puffer voll");id(recorder).turn_off();return;}
        const auto selected=std::string(id(scan_range).current_option());const auto bs=std::string(id(block_size).current_option());block=(uint8_t)atoi(bs.c_str());if(block!=4&&block!=8&&block!=16&&block!=32&&block!=64&&block!=128)block=32;
        nr=0;ri=0;eeprom=false;phase_mask=0;settings_mask=0;bool ok=true;
        auto add=[&](uint32_t a,uint32_t z){if(nr>=8||z<=a||z>65536||(!eeprom&&a<64)||(a%4)||(z%4)){ok=false;return;}for(size_t i=0;i<nr;i++)if(a<hi[i]&&z>lo[i]){ok=false;return;}lo[nr]=a;hi[nr++]=z;};
        if(selected=="Live Multibereich"){add(0x03C0,0x03D0);add(0x0750,0x0790);add(0x30DC,0x30EC);add(0x311C,0x3120);add(0x32D0,0x3300);add(0x3348,0x3380);}
        else if(selected=="Motor Schnell")add(0x0778,0x0790);
        else if(selected=="Multi Benutzerbereiche"){
        const std::string spec=id(multi_ranges).state;size_t p=0;while(p<spec.size()){unsigned a=0,z=0;int used=0;if(sscanf(spec.c_str()+p,"%4x-%4x%n",&a,&z,&used)!=2||used!=9){ok=false;break;}add(a,z+1);p+=used;if(p==spec.size())break;if(spec[p++]!=','||p==spec.size()){ok=false;break;}}
        }
        else if(selected=="Standard 0040-07FF")add(0x40,0x800);
        else if(selected=="Erweitert 0040-083F")add(0x40,0x840);
        else if(selected=="Test 0800-083F")add(0x800,0x840);
        else if(selected=="Kandidaten 0500-07FF")add(0x500,0x800);
        else if(selected=="Statischer Bereich 0400-04FF")add(0x400,0x500);
        else if(selected=="Blocktest 0040-013F")add(0x40,0x140);
        else if(selected=="EEPROM Test 0000-003F"||selected=="EEPROM 0000-007F"){eeprom=true;block=4;add(0,selected=="EEPROM Test 0000-003F"?0x40:0x80);}
        else if(selected=="Probe 0840-087F"){block=4;add(0x840,0x880);}
        else if(selected=="Erkundung 0840-0FFF")add(0x840,0x1000);
        else if(selected=="Probe 1000-103F"){block=4;add(0x1000,0x1040);}
        else if(selected=="Erkundung 1000-1FFF")add(0x1000,0x2000);
        else if(selected=="Erkundung 0040-FFFF")add(0x40,65536);
        else if(selected=="RAM Benutzerbereich"){const float a=id(custom_start).state,z=id(custom_end).state;if(!(a>=64&&z<=65536&&z>a))ok=false;else add((uint32_t)a,(uint32_t)z);}
        else ok=false;
        if(!ok||!nr){id(comm_status).publish_state("Ungueltige/ueberlappende Bereiche");id(recorder).turn_off();return;}
        single_scan=id(single_scan_requested)||eeprom||selected=="Test 0800-083F"||selected=="Blocktest 0040-013F"||selected=="Statischer Bereich 0400-04FF";
        const float limit=id(verified_end).state;
        for(size_t i=0;i<nr;i++)if(!eeprom&&hi[i]>0x840&&selected!="Live Multibereich"&&!(limit>=hi[i]&&limit<=65536)){if(!single_scan){id(comm_status).publish_state("Bereich nicht freigegeben");id(recorder).turn_off();return;}block=std::min<uint8_t>(block,32);}
        total=0;std::string ranges;for(size_t i=0;i<nr;i++){total+=(hi[i]-lo[i]+block-1)/block;char r[24];snprintf(r,sizeof(r),"%s%04X-%04X",i?",":"",(unsigned)lo[i],(unsigned)(hi[i]-1));ranges+=r;}
        float seconds=id(scan_period_seconds).state;if(!(seconds>=1&&seconds<=600))seconds=3;period=(uint32_t)(seconds*1000.0f);
        scan++;id(log_scan)=scan;started=now;addr=lo[0];range_end=hi[0];valid=packets=0;requested=block;received=0;
        char a[12],msg[240];snprintf(a,sizeof(a),"0x%04X",(unsigned)addr);snprintf(msg,sizeof(msg),"end=0x%04X version=V20.6 blocks=%u interval_ms=%lu block_size=%u space=%s addressing=%s ranges=%s raw_csv=%u",(unsigned)(hi[nr-1]-1),(unsigned)total,(unsigned long)period,block,eeprom?"EEPROM":"MEM",eeprom?"byte_test":"byte",ranges.c_str(),(unsigned)(id(raw_csv).state||eeprom));
        id(log_row).execute("BEGIN",a,"",msg);active=true;id(scan_sensor).publish_state(scan);id(progress_sensor).publish_state(0);id(valid_sensor).publish_state(0);id(missing_sensor).publish_state(0);id(comm_status).publish_state("Read-Session wird aufgebaut");schedule(SEND_ID,0);return;
        }
        if(phase != WAIT_RX){
        if(!ready(due))return;if(id(log_buffer).size()> 12000){id(log_row).execute("BUFFER_STOP","","","backpressure");finish(false);id(recorder).turn_off();return;}uint8_t b;unsigned drained=0;while(uart.available()&& drained < 512 && uart.read_byte(&b))drained++;if(drained){(void)drained;}request=phase;if(phase == SEND_ID){
        cmd[0]=0x11;cmd[1]=0;cmd[2]=0;cmd[3]=2;}else if(phase == SEND_UNLOCK){cmd[0]=0x20;cmd[1]=0x67;cmd[2]=0x2B;cmd[3]=0;}else{requested=(uint8_t)std::min((unsigned)block,(unsigned)(range_end - addr));received=0;uint16_t wire_addr=addr;
        cmd[0]=eeprom ? 0x31 : 0x30;cmd[1]=wire_addr & 0xFF;cmd[2]=wire_addr >> 8;cmd[3]=requested;}cmd[4]=(uint8_t)(cmd[0] + cmd[1] + cmd[2] + cmd[3]);n=0;sent=last_rx=now;uart.write_array(cmd,sizeof(cmd));phase=WAIT_RX;return;}uint8_t b;
        bool overflow=false;while(uart.available()&& uart.read_byte(&b)){last_rx=now;if(n < sizeof(rx))rx[n++]=b;else{overflow=true;break;}}if(overflow){fail("RX_OVERFLOW");return;}const bool continuation=request == SEND_READ && received > 0;
        size_t off=echo ?(continuation ? 1 : 5): 0;if(continuation){if(echo && n && rx[0] != 0){fail("ACK_ECHO_MISMATCH");return;}}if(request == SEND_ID){if(n == 4 && rx[0] == 0 && rx[1] == 0xC3 && rx[2] == 0x08 && rx[3] == 0xCB){echo=false;off=0;
        }else if(n >= 5 && memcmp(rx,cmd,5)== 0){echo=true;off=5;}else{if(now - sent >= timeout)fail(n ? "ID_FRAME_OR_TIMEOUT" : "NO_RX");return;}}if(!continuation && off && n >= 5 && memcmp(rx,cmd,5)!= 0){if(now - sent >= timeout)fail("ECHO_MISMATCH");
        return;}if(!continuation && n > off && rx[off] != 0){if(n == off + 1 && now - last_rx >= 30 && rx[off] <= 0x02){ack();fail("DEVICE_NACK");return;}if(now - sent >= timeout)fail("BAD_STATUS_OR_FRAME");return;}
        const size_t expected=off +(continuation ? 5 : request == SEND_ID ? 4 : request == SEND_UNLOCK ? 1 : 6);if(n < expected){if(now - sent >= timeout)fail(n ? "SHORT_OR_TIMEOUT" : "NO_RX");return;}if(n != expected){fail("EXTRA_BYTES");return;}
        if(request == SEND_ID){if(rx[off+1] != 0xC3 || rx[off+2] != 0x08 || rx[off+3] != 0xCB){fail("WRONG_ID_OR_CHECKSUM");return;}ack();id(miele_software_id).publish_state("2243 / 0x08C3");
        id(log_row).execute("ID","","0x08C3",echo ? "echo=yes" : "echo=no");schedule(SEND_UNLOCK,80);return;}if(request == SEND_UNLOCK){id(miele_read_key).publish_state("0x2B67");
        id(comm_status).publish_state(eeprom ? "Read-Session aktiv - EEPROM" : "Read-Session aktiv - RAM Scan");id(log_row).execute("UNLOCK","","","read_session_ok");schedule(SEND_READ,80);return;}const uint8_t *p=rx + off +(continuation ? 0 : 1);
        const uint16_t chunk_addr=addr + received;if((uint8_t)(p[0] + p[1] + p[2] + p[3])!= p[4]){fail("CHECKSUM");return;}ack();char row_addr[12],row_data[16],row_detail[80];snprintf(row_addr,sizeof(row_addr),"0x%04X",chunk_addr);
        snprintf(row_data,sizeof(row_data),"0x%02X%02X%02X%02X",p[0],p[1],p[2],p[3]);if(eeprom)snprintf(row_detail,sizeof(row_detail),"latency_ms=%lu wire_addr=0x%04X addressing=byte_test",(unsigned long)(now - sent),(unsigned)addr);
        else snprintf(row_detail,sizeof(row_detail),"latency_ms=%lu",(unsigned long)(now - sent));if(id(raw_csv).state||eeprom)id(log_row).execute(eeprom ? "EEPROM" : "DATA",row_addr,row_data,row_detail);if(!eeprom){
        if(chunk_addr>=0x3348 && chunk_addr<=0x337C){memcpy(settings+chunk_addr-0x3348,p,4);settings_mask|=1u<<((chunk_addr-0x3348)/4);}
        auto u=[&](int i){return(uint16_t)(p[i]|(uint16_t(p[i+1])<<8));};auto si=[&](int i){return(int16_t)u(i);};
        switch(chunk_addr){
        case 0x0788:door_code=p[1];phase_mask|=128;if(p[1]<=1)id(miele_door).publish_state(p[1]==0);else id(miele_door).invalidate_state();break;
        case 0x30E0:state_code=p[2];phase_mask|=8;break;
        case 0x30E4:id(c_dry).publish_state(p[0]);break;
        case 0x3348:remaining=u(2);phase_mask|=16;break;
        case 0x32D4:id(pump).publish_state((p[1]&2)!=0);break;
        case 0x32DC:id(water).publish_state(u(0));break;
        case 0x334C:status_bits=p[2];id(c_status).publish_state(status_bits);id(motor_motion).publish_state((status_bits&8)!=0);mode_code=p[1];phase_mask|=1;break;
        case 0x311C:id(c_dry2).publish_state(p[0]);context_a=p[1];context_b=p[2];phase_mask|=32;break;
        case 0x32F0:wash_signature=p[2];phase_mask|=64;break;
        case 0x3368:phase_code=p[2];phase_mask|=2;break;
        case 0x336C:subphase_code=p[2];phase_mask|=4;break;
        case 0x0778:id(c_motor0).publish_state(si(2));break;
        case 0x077C:id(c_motor1).publish_state(si(0));break;
        case 0x0780:id(c_motor3).publish_state(si(0));id(c_dir).publish_state(si(2));break;
        case 0x03C8:id(c_t1).publish_state(u(0));break;
        case 0x03CC:id(c_ntc).publish_state(u(0));break;
        }}
        packets++;received +=4;if(received < requested){n=0;sent=last_rx=now;return;}
        advance();
