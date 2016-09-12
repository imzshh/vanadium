import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import * as reportApi from '../apis/reportApi';
import uuid from 'node-uuid';

import {
    Button,
    Modal,
    Form,
    Input,
    message,
} from 'antd';
const createForm = Form.create;

import SettingSummaryNodeModal from '../components/SettingSummaryNodeModal';
import AddImgBox from '../components/AddImgBox';
import AddNodeBox from '../components/AddNodeBox';

class EditSummaryChartPage extends Component {
    constructor(props) {
        super(props);
        this.state = {
            reportTitle: '',
            components: [],
            currentComponents: [],
            selectedComponentId: null,
            masterComponentId: null,
            settingNodeModalVisible: false,
            SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal)
        };
    }

    render() {
        const {lang} = this.props;
        const {shopId} = this.props.params;
        const {reportTitle,settingNodeModalVisible,SettingSummaryNodeModal,currentComponents,selectedComponentId,editCoordinate} = this.state;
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
        let addImgHtml = [],addNodeHtml = [];
        if(currentComponents && currentComponents.length){
            currentComponents.forEach(component => {
                let coordinate = null;
                if(component.id == selectedComponentId){
                    coordinate = editCoordinate;
                }
                if(component.type == 'PartPicture'){
                    const imgHtml = <AddImgBox data={component} key={component.id} index={component.id} init={{x:200,y:103}} isDrag={true} editCoordinate={coordinate}
                                               onChange={this.handleGetEditedImgStyleData.bind(this)}
                                               onEditImg={this.handleEditCurrentImgStyle.bind(this)} onDelete={this.handleDeleteCurrentImgComponent.bind(this)}/>;
                    addImgHtml.push(imgHtml);
                }else if(component.type == 'SummaryStatusInfo'){
                    const nodeHtml = <AddNodeBox subNode={component.subComponents} data={component} key={component.id} index={component.id} init={{x:200,y:103}} isDrag={true} editCoordinate={coordinate}
                                                 onEditNode={this.handleEditCurrentNodeStyle.bind(this)} onDelete={this.handleDeleteCurrentNodeComponent.bind(this)}
                                                 onAddSubNode={this.handleSettingSubNode.bind(this)} onChange={this.handleGetEditedNodeStyleData.bind(this)} />;
                    addNodeHtml.push(nodeHtml);
                }
            });
        }
        return (
            <div>
                <div className="v-summary-chart-tools">
                    <ul className="v-station-report-name-ul">
                        <li>{lang.name}</li>
                        <li><Input value={reportTitle} onChange={this.handleReportNameChange.bind(this)}/></li>
                    </ul>
                    <div className='v-toolbar' style={{marginLeft: '250px'}}>
                        <Button onClick={this.handleAddNodeClick.bind(this)}>{lang.addNode}</Button>
                        <Button style={addImgBtn}>
                            <input type="file" style={fileStyle} onChange={this.handleAddImgClick.bind(this)}/>
                            <div style={addImgDiv}>{lang.addImg}</div>
                        </Button>
                        <Button onClick={this.handleBackUpLevel.bind(this)}>{lang.backSuperior}</Button>
                        <Button onClick={this.handleBtnSaveChartClick.bind(this)}>{lang.save}</Button>
                    </div>
                </div>
                <div className="v-summary-chart-content" onDragOver={this.handleDragOver.bind(this)}
                     onMouseMove={this.handleSvgMouseMoveClick.bind(this)} onMouseUp={this.handleSvgMouseUpClick.bind(this)}>
                    {addImgHtml}
                    {addNodeHtml}
                </div>
                <SettingSummaryNodeModal shopId={shopId} visible={settingNodeModalVisible} data={{}} onChange={this.handleSettingSummaryNodeChange.bind(this)}
                            onShowModal={this.handleShowOrHideSettingNodeModal.bind(this)}/>
            </div>
        )
    }

    componentDidMount() {
        var {shopId, reportId} = this.props.params;
        this.loadReportById(reportId);
    }

    componentWillReceiveProps(nextProps) {
        var {originalReportId} = this.props.params;
        var {reportId} = nextProps.params;
        if (originalReportId != reportId) {
            this.loadReportById(reportId);
        }
    }

    handleSettingSubNode(subNode,index){
        this.initCurrentComponents(subNode,index);
    }

    handleBackUpLevel(){
        const {masterComponentId,components} = this.state;
        const loop = (data,parentComponent) => {
            if(!data || !data.length){
                return null;
            }
            data.forEach(item => {
                const subComponents = item.subComponents;
                let isContinue = true,componentId = null,currentComponents = [];
                if(item.id == masterComponentId){
                    isContinue = false;
                    if(parentComponent){
                        currentComponents = parentComponent.subComponents;
                        componentId = parentComponent.masterComponentId;
                    }else{
                        currentComponents = components;
                        componentId = null;
                    }
                }else if(!masterComponentId){
                    isContinue = false;
                    currentComponents = components;
                    componentId = null;
                }
                if(isContinue){
                    loop(subComponents,item);
                }else{
                    this.setState({
                        currentComponents: currentComponents,
                        masterComponentId: componentId
                    });
                }
            });
        };
        loop(components);
    }

    initSummarySubComponents(components){
        let imgList = [],nodeList = [];
        if(components && components.length){
            components.forEach(component => {
                if(component.componentType == 'SummaryStatusInfo'){
                    const config = component.componentConfig;
                    let subComponents = [];
                    const subNodeComponents = component.subComponents;
                    const nodeObj = {
                        type: 'SummaryStatusInfo',
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        imageData: config.imageData,
                        config: config
                    };
                    if(subNodeComponents){
                        subComponents = this.initSummarySubComponents(subNodeComponents);
                    }
                    nodeObj.subComponents = subComponents;
                    nodeList.push(nodeObj);
                }else if(component.componentType == 'PartPicture'){
                    const imgObj = {
                        type: 'PartPicture',
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        imageData: component.componentConfig.imageData
                    };
                    imgList.push(imgObj);
                }
            });
        }
        return [].concat(imgList,nodeList);
    }

    initCurrentComponents(components,masterComponentId){
        let imgList = [],nodeList = [];
        if(components && components.length){
            components.forEach(component => {
                if(component.type == 'SummaryStatusInfo'){
                    const nodeObj = {
                        type: 'SummaryStatusInfo',
                        left: component.left,
                        id: component.id,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        subComponents: component.subComponents || [],
                        imageData: component.imageData,
                        config: component.config
                    };
                    nodeList.push(nodeObj);
                }else if(component.type == 'PartPicture'){
                    const imgObj = {
                        type: 'PartPicture',
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        width: component.width,
                        height: component.height,
                        imageData: component.imageData
                    };
                    imgList.push(imgObj);
                }
            });
        }
        this.setState({
            currentComponents: [].concat(nodeList,imgList),
            masterComponentId: masterComponentId
        });
    }

    changeCurrentComponents(list,editId){
        if(!list){
            return null;
        }
        const {components} = this.state;
        let newList = [].concat(components);
        if(editId){
            const loop = data => {
                if(!data || !data.length){
                    return null;
                }
                data.forEach(item => {
                    const subComponents = item.subComponents;
                    let isContinue = true;
                    if(item.id == editId){
                        isContinue = false;
                        item.subComponents = list;
                    }
                    if(isContinue){
                        loop(subComponents);
                    }
                });
            };
            loop(newList);
        }else{
            newList = list;
        }
        this.setState({
            currentComponents: list,
            components: newList
        });
    }

    handleDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleSvgMouseMoveClick(e){
        e = e || window.event;
        e.stopPropagation();
        if(this.editFlag){
            this.setState({
                editCoordinate: {
                    x: e.pageX,
                    y: e.pageY
                }
            });
        }
    }

    handleSvgMouseUpClick(e){
        e = e || window.event;
        e.stopPropagation();
        this.editFlag = false;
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
        this.editFlag = isEdit;
        this.setState({
            selectedComponentId: index
        });
    }

    handleDeleteCurrentImgComponent(selectedComponentId){
        const {currentComponents,masterComponentId} = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item,index) => {
            if(item.id == selectedComponentId){
                newList.splice(index,1);
            }
        });
        this.changeCurrentComponents(newList,masterComponentId);
        this.setState({
            selectedComponentId: null,
        });
    }

    handleGetEditedImgStyleData(style,selectedComponentId){
        const {currentComponents,masterComponentId} = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item,index) => {
            if(item.id == selectedComponentId){
                style.type = 'PartPicture';
                style.id = item.id;
                style.masterComponentId = item.masterComponentId;
                newList[index] = style;
            }
        });
        this.changeCurrentComponents(newList,masterComponentId);
    }

    handleEditCurrentNodeStyle(index,isEdit){
        this.editFlag = isEdit;
        this.setState({
            selectedComponentId: index
        });
    }

    handleDeleteCurrentNodeComponent(selectedComponentId){
        const {currentComponents,masterComponentId} = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item,index) => {
            if(item.id == selectedComponentId){
                newList.splice(index,1);
            }
        });
        this.changeCurrentComponents(newList,masterComponentId);
        this.setState({
            selectedComponentId: null,
        });
    }

    handleGetEditedNodeStyleData(style,selectedComponentId){
        const {currentComponents,masterComponentId} = this.state;
        const newList = [].concat(currentComponents);
        newList.forEach((item,index) => {
            if(item.id == selectedComponentId){
                style.type = 'SummaryStatusInfo';
                style.id = item.id;
                style.subComponents = item.subComponents;
                style.masterComponentId = item.masterComponentId;
                newList[index] = style;
            }
        });
        this.changeCurrentComponents(newList,masterComponentId);
    }

    settingImgArgument(imgData){
        const {currentComponents,masterComponentId} = this.state;
        const list = [].concat(currentComponents);
        const newData = {
            type: 'PartPicture',
            masterComponentId: masterComponentId,
            left: 0,
            id: uuid.v1(),
            top: 0,
            width: 200,
            height: 200,
            imageData: imgData
        };
        list.push(newData);
        this.changeCurrentComponents(list,masterComponentId);
        this.setState({
            selectedComponentId: newData.id,
        });
    }

    handleSettingSummaryNodeChange(values){
        if(values) {
            const {currentComponents,masterComponentId} = this.state;
            const list = [].concat(currentComponents);
            const newData = {
                type: 'SummaryStatusInfo',
                id: uuid.v1(),
                left: 0,
                top: 0,
                width: 180,
                height: 200,
                masterComponentId: masterComponentId,
                subComponents: [],
                imageData: '',
                config: values
            };
            list.push(newData);
            this.changeCurrentComponents(list,masterComponentId);
            this.setState({
                selectedComponentId: newData.id,
            });
        }
    }

    handleShowOrHideSettingNodeModal(visible){
        this.setState({
            settingNodeModalVisible: visible
        });
    }

    handleAddNodeClick(){
        this.setState({
            settingNodeModalVisible: true,
            SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal)
        });
    }

    handleReportNameChange(e){
        this.setState({
            reportTitle: this.target.value
        })
    }

    loadReportById(reportId) {
        if (reportId) {
            reportApi.getReportById(reportId).then(({response, body}) => {
                var report = body.report;
                if (!report) {
                    return;
                }

                var reportDetail = webtopUtility.parseJSV(report.detail);
                const components = this.initSummarySubComponents(reportDetail);
                this.setState({
                    components: components,
                    reportTitle: report.name
                });
            });
        }
    }

    trimWillSaveStationChartData(components,subIndex) {
        let list = [];
        if(components && components.length){
            components.forEach((component,index) => {
                if(component.type == 'SummaryStatusInfo'){
                    let configObj = {imageData: component.imageData};
                    if(component.config){
                        configObj = Object.assign({},component.config,configObj);
                    }
                    let subComponents = [];
                    if(component.subComponents){
                        subComponents = this.trimWillSaveStationChartData(component.subComponents,index);
                    }
                    let nodeObj = {
                        componentConfig: configObj,
                        componentType: "SummaryStatusInfo",
                        subComponents: subComponents || [],
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        height: component.height,
                        width: component.width,
                        zIndex: 0
                    };
                    list.push(nodeObj);
                }else if(component.type == 'PartPicture'){
                    let imgObj = {
                        componentConfig: {
                            imageData: component.imageData
                        },
                        componentType: "PartPicture",
                        id: component.id,
                        left: component.left,
                        top: component.top,
                        height: component.height,
                        width: component.width,
                        zIndex: 0
                    };
                    list.push(imgObj);
                }
            });
        }
        return list;
    }

    handleBtnSaveChartClick() {
        const {lang} = this.props;
        var {shopId, reportId} = this.props.params;
        const {components} = this.state;
        var report = {
            targetType: 'Shop',
            targetId: shopId,
            category: 'SummaryChart',
            name: this.state.reportTitle,
            detail: {
                components: this.trimWillSaveStationChartData(components,0)
            }
        };
        console.log(3545,report);
        // if (!reportId) {
        //     reportApi.createReport({report}).then(() => {
        //         message.info(lang.saveSuccess);
        //     });
        // } else {
        //     report.id = reportId;
        //     reportApi.updateReport({report}).then(() => {
        //         message.info(lang.saveSuccess);
        //     });
        // }
    }
}

EditSummaryChartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: EditSummaryChartPage,
    stateProps: [
        "lang"
    ],
    actionProps: [
    ]
});