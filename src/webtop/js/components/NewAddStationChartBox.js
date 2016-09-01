/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Icon,Input,message} from 'antd';

import AddImgBox from '../components/AddImgBox';
import NewAddNoteBox from '../components/NewAddNoteBox';
import AddFixtureBox from './AddFixtureBox';
import SettingFixtureNameModal from '../components/SettingFixtureNameModal';

class NewAddStationChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            settingFixtureModalVisible: false,
            reportName: '',
            editLineFlag: false,
            fixtureList: [],
            imgList: [],
            lineCoordinate: [],
            imgEditCoordinate: null
        };
    }

    render(){
        const {lang,stationId} = this.props;
        const {reportName,editLineFlag,settingFixtureModalVisible,imgList,imgIndex,imgEditCoordinate,fixtureList} = this.state;
        let addImgHtml = [],addNoteHtml = '',addFixtureHtml = [],lineEditDragHtml = '',addLineHtml = '';
        if(imgList && imgList.length){
            imgList.forEach((img,index) => {
                let imgCoordinate = null;
                if(imgIndex == index){
                    imgCoordinate = imgEditCoordinate;
                }
                const imgHtml = <AddImgBox data={img} key={index} index={index} isDrag={!editLineFlag} editCoordinate={imgCoordinate}/>;
                addImgHtml.push(imgHtml);
            });
        }
        if(fixtureList && fixtureList.length){
            fixtureList.forEach((fixture,index) => {
                const fixtureHtml = <AddFixtureBox stationId={stationId} data={fixture} key={index} index={index} isDrag={!editLineFlag}/>;
                addFixtureHtml.push(fixtureHtml);
            });
        }
        const fileStyle = {
            position: 'absolute',
            top: 0,
            zIndex: 10,
            left: 0,
            height: '28px',
            width: '80px',
            opacity: 0
        };
        const addImgDiv = {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '28px',
            lineHeight: '28px'
        };
        const addImgBtn = {
            position: 'relative',
            top: 0,
            left: 0,
            width: '80px',
            height: '28px'
        };
        return (
            <div>
                <div className='v-fixture-chart-content-top-tool'>
                    <div className='v-toolbar'>
                        <Button onClick={this.handleAddFixtureClick.bind(this)}>{lang.addStation}</Button>
                        <Button style={addImgBtn}>
                            <input type="file" style={fileStyle} onChange={this.handleAddImgClick.bind(this)}/>
                            <div style={addImgDiv}>{lang.addImg}</div>
                        </Button>
                        <Button onClick={this.handleAddLineClick.bind(this)}>{lang.addLine}</Button>
                        <Button onClick={this.handleAddNoteClick.bind(this)}>{lang.addNote}</Button>
                        <Button onClick={this.handleSaveStationChartSettingClick.bind(this)}>{lang.save}</Button>
                    </div>
                    <ul className="v-station-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={reportName} onChange={this.handleReportNameChange.bind(this)}/></li>
                    </ul>
                    <SettingFixtureNameModal stationId={stationId} visible={settingFixtureModalVisible} onShowModal={this.handleShowOrHideFixtureModal.bind(this)}
                                      onChange={this.handleGetFixture.bind(this)} />
                </div>
                <div className="v-fixture-chart-content-middle" onDragOver={this.handleDragOver.bind(this)} onMouseDown={this.handleSvgMouseDownClick.bind(this)}
                     onMouseMove={this.handleSvgMouseMoveClick.bind(this)} onMouseUp={this.handleSvgMouseUpClick.bind(this)}>
                    {addImgHtml}
                    {addNoteHtml}
                    {addFixtureHtml}
                    {lineEditDragHtml}
                    {addLineHtml}
                </div>
            </div>
        )
    }

    handleAddFixtureClick(){
        this.setState({
            settingFixtureModalVisible: true
        });
    }

    handleAddImgClick(e){
        let f = e.target.files[0];
        let reader = new FileReader();
        let self = this,ireg = /image\/.*/i;
        if(f.type.match(ireg)){
            reader.onload = (function(file) {
                return function(e) {
                    let result = this.result;
                    let data = result.substring(result.indexOf('base64,') + 7);
                    self.settingImgArgument(data);
                };
            })(f);
            reader.readAsDataURL(f);
        }
    }

    settingImgArgument(imgData){
        const {imgList} = this.state;
        const list = [].concat(imgList);
        const newData = {
            left: 0,
            top: 0,
            width: 200,
            height: 200,
            imageData: imgData
        };
        list.push(newData);
        this.setState({
            imgList: list
        });
    }

    handleAddLineClick(){

    }

    handleAddNoteClick(){

    }

    handleSaveStationChartSettingClick(){

    }

    handleReportNameChange(e){
        this.setState({
            reportName: e.target.value
        });
    }

    handleShowOrHideFixtureModal(visible){
        this.setState({
            settingFixtureModalVisible: visible
        });
    }

    handleGetFixture(obj){
        const {fixtureList} = this.state;
        const list = [].concat(fixtureList);
        if(obj.fixtureCode){
            let fixtureObj = {
                top: 0,
                left: 0,
                width: 240,
                height: 105,
                fixtureCode: obj.fixtureCode,
                stationCode: obj.stationCode
            };
            list.push(fixtureObj);
            this.setState({
                fixtureList: list
            });
        }
    }

    handleDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleSvgMouseDownClick(e){
        e = e || window.event;
        const {addLineCount,lineCoordinate} = this.state;
        let newLineCoordinate = [].concat(lineCoordinate);
        if(addLineCount) {
            this.drawLineFlag = true;
            let lineFrom = {
                beginX: e.pageX - 220,
                beginY: e.pageY - 165
            };
            newLineCoordinate.push(lineFrom);
            this.setState({
                lineCoordinate: newLineCoordinate,
                lineZIndex: 1
            });
        }
    }

    editDrawLine(point){
        const {lineCoordinate,lineIndex,lineEditDivIndex} = this.state;
        let lineList = [].concat(lineCoordinate);
        if(lineList && lineList.length){
            lineList.forEach((item,index) => {
                if(lineIndex == index){
                    if(lineEditDivIndex == 1){
                        item.beginX = point.left;
                        item.beginY = point.top;
                    }else if(lineEditDivIndex == 2){
                        item.endX = point.left;
                        item.endY = point.top;
                    }
                }
            });
        }
        this.setState({
            lineCoordinate: lineList
        });
    }

    handleSvgMouseMoveClick(e){
        e = e || window.event;
        if(this.editNoteFlag){
            this.setState({
                noteEditCoordinate: {
                    x: e.pageX,
                    y: e.pageY
                }
            });
        }
        if(this.editImgFlag){
            this.setState({
                imgEditCoordinate: {
                    x: e.pageX,
                    y: e.pageY
                }
            });
        }
        if(this.editLineFlag){
            let linePoint ={
                top: e.pageY - 165,
                left: e.pageX - 220
            };
            this.editDrawLine(linePoint);
        }
        if(this.drawLineFlag){
            const {lineCoordinate} = this.state;
            let newLineCoordinate = [].concat(lineCoordinate);
            let len = newLineCoordinate.length;
            newLineCoordinate[len-1].endX = e.pageX - 220;
            newLineCoordinate[len-1].endY = e.pageY - 165;
            this.setState({
                lineCoordinate: newLineCoordinate
            });
        }
    }

    handleSvgMouseUpClick(e){
        this.drawLineFlag = false;
        this.editImgFlag = false;
        this.editNoteFlag = false;
        this.editLineFlag = false;
        this.setState({
            addLineCount: false,
            lineZIndex: 1
        });
    }
}

export default reduxUtility.connectComponent({
    component: NewAddStationChartBox,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});