/**
 * Created by benyue.liu on 2016/9/8.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Menu,Button,Icon,Input,message} from 'antd';

import AddImgBox from '../components/AddImgBox';
import AddNoteBox from '../components/AddNoteBox';
import AddLineBox from '../components/AddLineBox';
import AddPointsBox from '../components/AddPointsBox';
import SelectPointsForm from '../components/SelectPointsForm';
import {addReports,editReports,getReport} from '../apis/pointChartApi';

class EditStationChartPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointsModalVisible: false,
            dimensions: null,
            reportName: '',
            reportData: null,
            editLine: false,
            pointList: [],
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
        const {lang} = this.props;
        const {partId} = this.props.params;
        const {reportName,editLine,pointsModalVisible,imgList,imgIndex,imgEditCoordinate,pointList,noteList,noteIndex,noteEditCoordinate,
            lineList,lineIndex,lineEditCoordinate} = this.state;
        let addImgHtml = [],addNoteHtml = [],addPointsHtml = [],addLineHtml = [];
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
        if(pointList && pointList.length){
            pointList.forEach((point,index) => {
                const name = this.getDimensionObj(point.pointId);
                const pointHtml = <AddPointsBox data={point} key={index} index={index} isDrag={!editLine} name={name}
                                                   onChange={this.handleGetEditedPointStyleData.bind(this)} onDelete={this.handleDeleteCurrentPointComponent.bind(this)}/>;
                addPointsHtml.push(pointHtml);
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
                <div className='v-pointchart-content-top-tool'>
                    <ul className="v-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={reportName} onChange={this.handleReportNameChange.bind(this)}/></li>
                    </ul>
                    <div className='v-toolbar' style={{marginLeft: '240px'}}>
                        <Button onClick={this.handleAddPointClick.bind(this)}>{lang.addPoints}</Button>
                        <Button style={addImgBtn}>
                            <input type="file" style={fileStyle} onChange={this.handleAddImgClick.bind(this)}/>
                            <div style={addImgDiv}>{lang.addImg}</div>
                        </Button>
                        <Button onClick={this.handleAddLineClick.bind(this)}>{lang.addLine}</Button>
                        <Button onClick={this.handleAddNoteClick.bind(this)}>{lang.addNote}</Button>
                        <Button onClick={this.handleSaveStationChartSettingClick.bind(this)}>{lang.save}</Button>
                    </div>
                    <SelectPointsForm pointsVisible={pointsModalVisible} lang={lang} onDisplay={this.handleShowOrHideDimensionModal.bind(this)} partId={partId}
                                      onSelectPoints={this.handleSelectedDimensions.bind(this)} />
                </div>
                <div className="v-pointchart-content-chart" onDragOver={this.handleDragOver.bind(this)} onMouseDown={this.handleSvgMouseDownClick.bind(this)}
                     onMouseMove={this.handleSvgMouseMoveClick.bind(this)} onMouseUp={this.handleSvgMouseUpClick.bind(this)}>
                    {addImgHtml}
                    {addNoteHtml}
                    {addPointsHtml}
                    {addLineHtml}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {reportId} = this.props.params;
        if(reportId){
            this.getPointsChartDataRequest(reportId);
        }
        this.initDimensionsList(this.props);
    }

    componentWillReceiveProps(nextProps){
        const {reportId,partId} = nextProps.params;
        let isUpdate = reportId != this.props.params.reportId;
        if(isUpdate){
            if(reportId && reportId != 'new'){
                this.getPointsChartDataRequest(reportId);
            }else{
                this.setState({
                    reportData: null
                });
            }
        }
        if(partId != this.props.params.partId){
            this.initDimensionsList(nextProps);
        }
    }

    componentWillUpdate(nextProps,nextState){
        const {reportData} = nextState;
        if(reportData != this.state.reportData){
            this.initEditPointChartBox(reportData);
        }
    }

    initDimensionsList(nowProps){
        const {groups,models} = nowProps;
        const {partId} = nowProps.params;
        if(groups.count()){
            if(partId){
                const model = models.getById(partId);
                if(model){
                    const dimensions = model.get('dimensions');
                    if (!dimensions) {
                        this.props.getModelDetailRequest({modelId:partId});
                    }
                }
            }
        }else{
            this.props.listGroupsRequest();
        }
    }

    getDimensionObj(id){
        const {models} = this.props;
        const {partId} = this.props.params;
        let dimensionName = '',dimensions = null;
        if(partId){
            const model = models.getById(partId);
            if(model){
                dimensions = model.get('dimensions');
            }
        }
        if(dimensions){
            dimensions.forEach(dimension => {
                if(dimension.get('id') == id){
                    dimensionName = dimension.get('code');
                }
            });
        }
        return dimensionName;
    }

    getPointsChartDataRequest(reportId){
        getReport(reportId).then(({request,body}) => {
            this.setState({
                reportData: body.report
            });
        }).catch(err => {
            this.props.setError(err);
        });
    }

    initEditPointChartBox(data){
        let lineList = [], imgList= [], noteList = [], pointList =[],reportName = '';
        if(data){
            let components = data.detail.components;
            reportName = data.name;
            components.forEach(item => {
                if(item.componentType == 'PointStatusInfo'){
                    let pointObj = item.componentConfig;
                    let styleObj = {
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                        pointId: pointObj.pointId,
                        statisticsParams: pointObj.statisticsParams
                    };
                    pointList.push(styleObj);
                }else if(item.componentType == 'PartPicture'){
                    const imgStyle = {
                        imageData: item.componentConfig.imageData,
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height
                    };
                    imgList.push(imgStyle);
                }else if(item.componentType == 'Line'){
                    let lineData = item.componentConfig;
                    const lineStyle = {
                        beginX: lineData.beginX,
                        beginY: lineData.beginY,
                        endX: lineData.endX,
                        endY: lineData.endY,
                        width: lineData.width,
                        r: lineData.r,
                        g: lineData.g,
                        b: lineData.b,
                        a: lineData.a,
                        dashStyle: lineData.dashStyle || 0
                    };
                    lineList.push(lineStyle);
                }else if(item.componentType == 'Note'){
                    const config = item.componentConfig;
                    const noteStyle = {
                        text: config.text,
                        fontSize: config.fontSize || 0,
                        fontStyle: config.fontStyle || 0,
                        left: item.left,
                        top: item.top,
                        width: item.width,
                        height: item.height,
                        r: config.r,
                        g: config.g,
                        b: config.b,
                        a: config.a
                    };
                    if(config.fontName){
                        noteStyle.fontName = config.fontName;
                    }
                    noteList.push(noteStyle);
                }
            });
        }
        this.setState({
            reportName: reportName,
            lineZIndex: 1,
            noteList: noteList,
            imgList: imgList,
            pointList: pointList,
            lineList: lineList
        });
    }

    handleAddPointClick(){
        this.setState({
            pointsModalVisible: true
        });
    }

    handleGetEditedPointStyleData(style,index){
        if(index || index === 0){
            const {pointList} = this.state;
            const newList = [].concat(pointList);
            newList[index] = style;
            this.setState({
                pointList: newList
            });
        }
    }

    handleDeleteCurrentPointComponent(index){
        const {pointList} = this.state;
        let newList = [].concat(pointList);
        newList.splice(index,1);
        this.setState({
            pointList: newList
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
        const {onChange,lang,data} = this.props;
        const {partId} = this.props.params;
        const {reportName} = this.state;
        if(partId){
            const components = this.trimWillSavePointChartData();
            const options = {
                category: "ProductStatusReport",
                detail: {components},
                name: reportName,
                targetId: partId,
                targetType: "part"
            };
            if(!reportName){
                message.success(lang.noSettingName);
                return;
            }
            if(!data){
                addReports({report:options}).then(({request,body}) => {
                    if(onChange){
                        onChange();
                    }
                    message.success(lang.addSuccessfully);
                }).catch(err => {
                    this.props.setError(err);
                });
            }else{
                options.id = data.id;
                editReports({report:options}).then(({request,body}) => {
                    if(onChange){
                        onChange();
                    }
                    message.success(lang.editSuccessfully);
                }).catch(err => {
                    this.props.setError(err);
                });
            }
        }
    }

    trimWillSavePointChartData(){
        const {lineList,imgList,noteList,pointList} = this.state;
        let lineLength = lineList.length,imgLength = imgList.length,noteLength = noteList.length,pointLength = pointList.length,components = [];
        if(imgList && imgLength){
            imgList.forEach((img,imgIndex) => {
                let imgObj = {
                    componentConfig: {
                        imageData: img.imageData
                    },
                    componentType: "PartPicture",
                    id: imgIndex,
                    left: img.left,
                    top: img.top,
                    height: img.height,
                    width: img.width,
                    zIndex:0
                };
                components.push(imgObj);
            });
        }
        if(pointList && pointLength){
            pointList.forEach((point,pointIndex) => {
                let pointObj = {
                    componentConfig: {
                        pointId: point.pointId,
                        statisticsParams: point.statisticsParams || ['CP','sixSigma','LST','ACC']
                    },
                    componentType: "PointStatusInfo",
                    id: imgLength + pointIndex,
                    left: point.left,
                    top: point.top,
                    height: point.height,
                    width: point.width,
                    zIndex:0
                };
                components.push(pointObj);
            });
        }
        if(lineList && lineLength){
            lineList.forEach((line,lineIndex) => {
                const lineLeft = line.endX > line.beginX ? line.beginX - 10 : line.endX - 10;
                const lineTop = line.endY > line.beginY ? line.beginY - 10 : line.endY - 10;
                const lineWidth = Math.abs(line.endX - line.beginX) + 20;
                const lineHeight = Math.abs(line.endY - line.beginY) + 20;
                let lineObj = {
                    componentConfig: {
                        beginX: line.beginX,
                        beginY: line.beginY,
                        endX: line.endX,
                        endY: line.endY,
                        a: 1,
                        b: line.b,
                        g: line.g,
                        r: line.r,
                        width: line.width,
                        dashStyle: line.dashStyle || 0
                    },
                    componentType: "Line",
                    id: imgLength + pointLength + lineIndex,
                    left: lineLeft,
                    top: lineTop,
                    height: lineHeight,
                    width: lineWidth,
                    zIndex:0
                };
                components.push(lineObj);
            });
        }
        if(noteList && noteLength){
            noteList.forEach((note,noteIndex) => {
                let noteObj = {
                    componentConfig: {
                        a: 1,
                        b: note.b || 0,
                        fontFamily: note.fontFamily || 'normal',
                        fontSize: note.fontSize || 0,
                        fontStyle: note.fontStyle || 0,
                        g: note.g || 0,
                        r: note.r || 0,
                        text:note.text
                    },
                    componentType: "Note",
                    id: imgLength + pointLength + lineLength + noteIndex,
                    left: note.left,
                    top: note.top,
                    height: note.height,
                    width: note.width,
                    zIndex:0
                };
                components.push(noteObj);
            });
        }
        return components;
    }

    handleReportNameChange(e){
        this.setState({
            reportName: e.target.value
        });
    }

    handleShowOrHideDimensionModal(visible){
        this.setState({
            pointsModalVisible: visible
        });
    }

    handleSelectedDimensions(points){
        const {pointList} = this.state;
        const list = [].concat(pointList);
        if(points && points.length){
            points.forEach(point => {
                let isAddPointFlag = true;
                pointList.forEach(item => {
                    if(item.pointId == point){
                        isAddPointFlag = false;
                    }
                });
                if(isAddPointFlag){
                    let pointObj = {
                        top: 0,
                        left: 0,
                        width: 180,
                        height: 200,
                        pointId: point,
                        statisticsParams: ['CP','sixSigma','LST','ACC']
                    };
                    list.push(pointObj);
                }
            });
            this.setState({
                pointList: list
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
        const {editLine,lineList,lineIndex} = this.state;
        let newLineCoordinate = [].concat(lineList);
        if(editLine) {
            this.drawLineFlag = true;
            const lineFrom = {
                beginX: e.pageX - 220,
                beginY: e.pageY - 153,
                width: 2,
                r: 0,
                g: 0,
                b: 0,
                dashStyle: 0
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
                endY: list[lineIndex].endY,
                width: list[lineIndex].width,
                r: list[lineIndex].r,
                g: list[lineIndex].g,
                b: list[lineIndex].b,
                dashStyle: list[lineIndex].dashStyle,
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
                left: e.pageX - 220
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
                width: newLineCoordinate[len-1].width,
                r: newLineCoordinate[len-1].r,
                g: newLineCoordinate[len-1].g,
                b: newLineCoordinate[len-1].b,
                dashStyle: newLineCoordinate[len-1].dashStyle,
                endX: e.pageX - 220,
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
    component: EditStationChartPage,
    stateProps: [
        'lang',
        'models',
        'groups',
        'dimensions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest',
        'listGroupsRequest'
    ]
});