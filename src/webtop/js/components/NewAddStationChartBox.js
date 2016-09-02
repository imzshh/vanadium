/**
 * Created by benyue.liu on 2016/9/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Icon,Input,message} from 'antd';

import AddImgBox from '../components/AddImgBox';
import AddNoteBox from '../components/AddNoteBox';
import AddLineBox from '../components/AddLineBox';
import AddFixtureBox from '../components/AddFixtureBox';
import SettingFixtureNameModal from '../components/SettingFixtureNameModal';

class NewAddStationChartBox extends Component {

    constructor(props){
        super(props);
        this.state = {
            settingFixtureModalVisible: false,
            reportName: '',
            editLine: false,
            fixtureList: [],
            imgList: [],
            imgIndex: null,
            noteList: [],
            noteIndex: null,
            lineList: [],
            lineIndex: null,
            lineEditDivIndex: null,
            imgEditCoordinate: null,
            noteEditCoordinate: null,
            lineEditCoordinate: null
        };
    }

    render(){
        const {lang,stationId} = this.props;
        const {reportName,editLine,settingFixtureModalVisible,imgList,imgIndex,imgEditCoordinate,fixtureList,noteList,noteIndex,noteEditCoordinate,
                lineList,lineIndex,lineEditCoordinate} = this.state;
        let addImgHtml = [],addNoteHtml = [],addFixtureHtml = [],lineEditDragHtml = '',addLineHtml = [];
        if(imgList && imgList.length){
            imgList.forEach((img,index) => {
                let imgCoordinate = null;
                if(imgIndex == index){
                    imgCoordinate = imgEditCoordinate;
                }
                const imgHtml = <AddImgBox data={img} key={index} index={index} init={{x:200,y:153}} isDrag={!editLine} editCoordinate={imgCoordinate} onChange={this.handleGetEditedImgStyleData.bind(this)}
                                        onEditImg={this.handleEditCurrentImgStyle.bind(this)} onDelete={this.handleDeleteCurrentImgComponent.bind(this)}/>;
                addImgHtml.push(imgHtml);
            });
        }
        if(fixtureList && fixtureList.length){
            fixtureList.forEach((fixture,index) => {
                const fixtureHtml = <AddFixtureBox stationId={stationId} data={fixture} key={index} index={index} isDrag={!editLine}
                                                   onChange={this.handleGetEditedFixtureStyleData.bind(this)} onDelete={this.handleDeleteCurrentFixtureComponent.bind(this)}/>;
                addFixtureHtml.push(fixtureHtml);
            });
        }
        if(noteList && noteList.length){
            noteList.forEach((note,index) => {
                let noteCoordinate = null;
                if(noteIndex == index){
                    noteCoordinate = noteEditCoordinate;
                }
                const noteHtml = <AddNoteBox data={note} key={index} index={index} init={{x:200,y:153}} isDrag={!editLine} editCoordinate={noteCoordinate} onChange={this.handleGetEditedNoteStyleData.bind(this)}
                                           onEditNote={this.handleEditCurrentNoteStyle.bind(this)} onDelete={this.handleDeleteCurrentNoteComponent.bind(this)}/>;
                addNoteHtml.push(noteHtml);
            });
        }
        if(lineList && lineList.length){
            lineList.forEach((line,index) => {
                let lineCoordinate = null;
                if(lineIndex == index){
                    lineCoordinate = lineEditCoordinate;
                }
                const lineHtml = <AddLineBox data={line} key={index} index={index} editCoordinate={lineCoordinate} onDelete={this.handleDeleteCurrentLineComponent.bind(this)}
                                           onEditLine={this.handleEditCurrentLineStyle.bind(this)} onChange={this.handleGetEditLineStyleData.bind(this)}/>;
                addLineHtml.push(lineHtml);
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

    handleGetEditedFixtureStyleData(style,index){
        if(index || index === 0){
            const {fixtureList} = this.state;
            const newList = [].concat(fixtureList);
            newList[index] = style;
            this.setState({
                fixtureList: newList
            });
        }
    }

    handleDeleteCurrentFixtureComponent(index){
        const {fixtureList} = this.state;
        let newList = [].concat(fixtureList);
        newList.splice(index,1);
        this.setState({
            fixtureList: newList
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

    handleEditCurrentImgStyle(index,isEdit){
        this.editImgFlag = isEdit;
        this.setState({
            imgIndex: index
        });
    }

    handleDeleteCurrentImgComponent(index){
        const {imgList} = this.state;
        let newList = [].concat(imgList);
        newList.splice(index,1);
        this.setState({
            imgIndex: undefined,
            imgList: newList
        });
    }

    handleGetEditedImgStyleData(style,index){
        if(index || index === 0){
            const {imgList} = this.state;
            const newList = [].concat(imgList);
            newList[index] = style;
            this.setState({
                imgList: newList
            });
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
        this.setState({
            editLine: true
        });
    }

    handleDeleteCurrentLineComponent(index){
        const {lineList} = this.state;
        let newList = [].concat(lineList);
        newList.splice(index,1);
        this.setState({
            lineIndex: undefined,
            lineList: newList
        });
    }

    handleGetEditLineStyleData(style,index){
        if(index || index === 0){
            const {lineList} = this.state;
            const newList = [].concat(lineList);
            newList[index] = style;
            this.setState({
                lineList: newList
            });
        }
    }

    handleEditCurrentLineStyle(index,isEdit,movePointIndex){
        this.editLineFlag = isEdit;
        this.setState({
            lineIndex: index,
            lineEditDivIndex: movePointIndex
        });
    }

    handleAddNoteClick(){
        const {noteList} = this.state;
        const list = [].concat(noteList);
        const newData = {
            left: 0,
            top: 0,
            width: 180,
            height: 200,
            text: '',
            fontSize: 0,
            fontStyle: 0,
            r: 0,
            g: 0,
            b: 0,
            a: 1
        };
        list.push(newData);
        this.setState({
            noteList: list
        });
    }

    handleEditCurrentNoteStyle(index,isEdit){
        this.editNoteFlag = isEdit;
        this.setState({
            noteIndex: index
        });
    }

    handleDeleteCurrentNoteComponent(index){
        const {noteList} = this.state;
        let newList = [].concat(noteList);
        newList.splice(index,1);
        this.setState({
            noteIndex: undefined,
            noteList: newList
        });
    }

    handleGetEditedNoteStyleData(style,index){
        if(index || index === 0){
            const {noteList} = this.state;
            const newList = [].concat(noteList);
            newList[index] = style;
            this.setState({
                noteList: newList
            });
        }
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
        const {editLine,lineList} = this.state;
        let newLineCoordinate = [].concat(lineList);
        if(editLine) {
            this.drawLineFlag = true;
            const lineFrom = {
                beginX: e.pageX - 200,
                beginY: e.pageY - 153
            };
            newLineCoordinate.push(lineFrom);
            this.setState({
                lineList: newLineCoordinate,
                lineZIndex: 1
            });
        }
    }

    editDrawLine(point){
        const {lineList,lineIndex,lineEditDivIndex} = this.state;
        let list = [].concat(lineList);
        if(list && list.length){
            let lineObj = {
                beginX: list[lineIndex].beginX,
                beginY: list[lineIndex].beginY,
                endX: list[lineIndex].endX,
                endY: list[lineIndex].endY
            };
            if(lineEditDivIndex == 1){
                lineObj.beginX = point.left;
                lineObj.beginY = point.top;
            }else if(lineEditDivIndex == 2){
                lineObj.endX = point.left;
                lineObj.endY = point.top;
            }
            list[lineIndex] = lineObj;
        }
        this.setState({
            lineList: list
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
                top: e.pageY - 153,
                left: e.pageX - 200
            };
            this.editDrawLine(linePoint);
        }
        if(this.drawLineFlag){
            const {lineList} = this.state;
            let newLineCoordinate = [].concat(lineList);
            let len = newLineCoordinate.length;
            const lineObj = {
                beginX: newLineCoordinate[len-1].beginX,
                beginY: newLineCoordinate[len-1].beginY,
                endX: e.pageX - 200,
                endY: e.pageY - 153
            };
            newLineCoordinate[len-1] = lineObj;
            this.setState({
                lineList: newLineCoordinate
            });
        }
    }

    handleSvgMouseUpClick(e){
        this.drawLineFlag = false;
        this.editImgFlag = false;
        this.editNoteFlag = false;
        this.editLineFlag = false;
        this.setState({
            editLine: false,
            lineEditDivIndex: null,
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