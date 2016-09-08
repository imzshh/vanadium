import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as webtopUtility from '../utilities/webtopUtility';
import * as reportApi from '../apis/reportApi';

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
            settingNodeModalVisible: false,
            imgList: [],
            imgIndex: undefined,
            imgEditCoordinate: null,
            nodeList: [],
            nodeIndex: undefined,
            nodeEditCoordinate: null,
            SettingSummaryNodeModal: createForm()(SettingSummaryNodeModal)
        }
    }

    render() {
        const {lang} = this.props;
        var {shopId} = this.props.params;
        var {reportTitle,settingNodeModalVisible,SettingSummaryNodeModal,imgList,imgIndex,imgEditCoordinate,nodeList,nodeIndex,nodeEditCoordinate} = this.state;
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
        if(imgList && imgList.length){
            imgList.forEach((img,index) => {
                let imgCoordinate = null;
                if(imgIndex == index){
                    imgCoordinate = imgEditCoordinate;
                }
                const imgHtml = <AddImgBox data={img} key={index} index={index} init={{x:200,y:103}} isDrag={true} editCoordinate={imgCoordinate} onChange={this.handleGetEditedImgStyleData.bind(this)}
                                           onEditImg={this.handleEditCurrentImgStyle.bind(this)} onDelete={this.handleDeleteCurrentImgComponent.bind(this)}/>;
                addImgHtml.push(imgHtml);
            });
        }
        if(nodeList && nodeList.length){
            nodeList.forEach((node,index) => {
                let nodeCoordinate = null;
                if(nodeIndex == index){
                    nodeCoordinate = nodeEditCoordinate;
                }
                const nodeHtml = <AddNodeBox data={node} key={index} index={index} init={{x:200,y:103}} isDrag={true} editCoordinate={nodeCoordinate} onChange={this.handleGetEditedNodeStyleData.bind(this)}
                                           onEditNode={this.handleEditCurrentNodeStyle.bind(this)} onDelete={this.handleDeleteCurrentNodeComponent.bind(this)}/>;
                addNodeHtml.push(nodeHtml);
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

    handleDragOver(e){
        e = e || window.event;
        e.preventDefault();
        return true;
    }

    handleSvgMouseMoveClick(e){
        e = e || window.event;
        e.stopPropagation();
        if(this.editImgFlag){
            this.setState({
                imgEditCoordinate: {
                    x: e.pageX,
                    y: e.pageY
                }
            });
        }
        if(this.editNodeFlag){
            this.setState({
                nodeEditCoordinate: {
                    x: e.pageX,
                    y: e.pageY
                }
            });
        }
    }

    handleSvgMouseUpClick(e){
        e = e || window.event;
        e.stopPropagation();
        this.editImgFlag = false;
        this.editNodeFlag = false;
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

    handleEditCurrentNodeStyle(index,isEdit){
        this.editNodeFlag = isEdit;
        this.setState({
            nodeIndex: index
        });
    }

    handleDeleteCurrentNodeComponent(index){
        const {nodeList} = this.state;
        let newList = [].concat(nodeList);
        newList.splice(index,1);
        this.setState({
            nodeIndex: undefined,
            nodeList: newList
        });
    }

    handleGetEditedNodeStyleData(style,index){
        if(index || index === 0){
            const {nodeList} = this.state;
            const newList = [].concat(nodeList);
            newList[index] = style;
            this.setState({
                nodeList: newList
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

    handleSettingSummaryNodeChange(values){
        if(values) {
            const {nodeList} = this.state;
            const list = [].concat(nodeList);
            const newData = {
                left: 0,
                top: 0,
                width: 180,
                height: 200,
                imageData: '',
                config: values
            };
            list.push(newData);
            this.setState({
                nodeList: list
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
                this.setState({
                    reportTitle: report.name,
                    summaryItems: reportDetail.summaryItems,
                });
            });
        }
    }

    trimWillSaveStationChartData() {
        const {stationId} = this.props;
        const {imgList, nodeList} = this.state;
        let imgLength = imgList.length, nodeLength = nodeList.length, components = [];
        if (imgList && imgLength) {
            imgList.forEach((img, imgIndex) => {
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
                    zIndex: 0
                };
                components.push(imgObj);
            });
        }
        if (nodeList && nodeLength) {
            nodeList.forEach((node, nodeIndex) => {
                let configObj = {imageData: node.imageData};
                if(node.config){
                    configObj = Object.assign({},node.config,configObj);
                }
                let nodeObj = {
                    componentConfig: configObj,
                    componentType: "FixtureStatusInfo",
                    id: imgLength + nodeIndex,
                    left: node.left,
                    top: node.top,
                    height: node.height,
                    width: node.width,
                    zIndex: 0
                };
                components.push(nodeObj);
            });
        }
        return components;
    }

    handleBtnSaveChartClick() {
        const {lang} = this.props;
        var {shopId, reportId} = this.props.params;
        var report = {
            targetType: 'Shop',
            targetId: shopId,
            category: 'SummaryChart',
            name: this.state.reportTitle,
            detail: {
                components: this.trimWillSaveStationChartData()
            }
        };
        if (!reportId) {
            reportApi.createReport({report}).then(() => {
                message.info(lang.saveSuccess);
            });
        } else {
            report.id = reportId;
            reportApi.updateReport({report}).then(() => {
                message.info(lang.saveSuccess);
            });
        }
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