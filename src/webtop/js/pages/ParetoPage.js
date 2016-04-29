/**
 * Created by jianglei on 2016/4/27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import ParetoChart from '../components/ParetoChart';
import  QueryForm from  '../components/QueryForm';
import {
    Row,
    Col,
    Collapse,
    Form,
    Input,
    DatePicker,
    Tree,
    Button,
    InputNumber,
    Radio,
    Table,
    Icon,
    Checkbox,
    Select,
    message,
    Modal
} from 'antd';
const Panel = Collapse.Panel;
const RadioGroup = Radio.Group;

class ParetoPage extends Component {
    render() {
        const {lang, userSettings, paretoData} = this.props;
        const radioStyle = {
            display: 'block',
            height: '30px',
            lineHeight: '30px',
        };

        return <div>
            <Row>
                <Col span="6">
                    <Collapse defaultActiveKey={['1','2','3','4']}>
                        <Panel header={lang.showFormatter} key='1'>
                            <QueryForm lang={lang}></QueryForm>
                        </Panel>
                        <Panel header="选择统计方式" key='2'>
                            <RadioGroup value={this.state.chartType} onChange={this.handleChartTypeChanged.bind(this)}>
                                <Radio style={radioStyle} key="average" value='Average'>平均值</Radio>
                                <Radio style={radioStyle} key="range" value='Range'>极差值</Radio>
                                <Radio style={radioStyle} key="sigma" value='Sigma'>标准差</Radio>
                                <Radio style={radioStyle} key="6sigma" value='SixSigma'>6δ</Radio>
                                <Radio style={radioStyle} key="cp" value='CP'>Cp值</Radio>
                                <Radio style={radioStyle} key="pp" value='PP'>Pp值</Radio>
                                <Radio style={radioStyle} key="cpk" value='CPK'>Cpk值</Radio>
                                <Radio style={radioStyle} key="ppk" value='PPK'>Ppk值</Radio>
                                <Radio style={radioStyle} key="spec" value='SPEC'>合格率</Radio>
                            </RadioGroup>
                        </Panel>
                        <Panel header="排序方式" key='3'>
                            <RadioGroup value={this.state.orderByDesc} onChange={this.handleOrderChanged.bind(this)}>
                                <Radio key="desc" value={true}>降序</Radio>
                                <Radio key="asc" value={false}>升序</Radio>
                            </RadioGroup>
                        </Panel>
                        <Panel header="设定" key='4'>
                            <Button type="primary" style={{ width: 150 }}
                                    onClick={this.handleShowModal.bind(this)}>设定</Button>
                        </Panel>
                    </Collapse>
                </Col>
                <Col span="18">
                    <ParetoChart paretoData={paretoData} chartType={this.state.chartType}
                                 orderByDesc={this.state.orderByDesc}></ParetoChart>
                </Col>
            </Row>
            <Modal title="设定" visible={this.state.visible}
                   onOk={this.handleOk.bind(this)} onCancel={this.handleCancel.bind(this)}>
                <Row>
                    <Col span="6">标准差基准线：</Col>
                    <Col span="12"><InputNumber style={{ width: 150 }}/></Col>
                </Row>
                <Row>
                    <Col span="6">6Sigma基准线：</Col>
                    <Col span="12"><InputNumber style={{ width: 150 }}/></Col>
                </Row>
                <Row>
                    <Col span="6">CP值基准线：</Col>
                    <Col span="12"><InputNumber style={{ width: 150 }}/></Col>
                </Row>
                <Row>
                    <Col span="6">CPK值基准线：</Col>
                    <Col span="12"><InputNumber style={{ width: 150 }}/></Col>
                </Row>
                <Row>
                    <Col span="6">分隔直线设定：</Col>
                    <Col span="12"><InputNumber style={{ width: 150 }}/></Col>
                </Row>
                <Row>
                    <Col span="6">合格率设定：</Col>
                    <Col span="12"><InputNumber style={{ width: 150 }}/></Col>
                </Row>
            </Modal>
        </div>
    }

    handleShowModal() {
        this.setState({
            visible: true
        });
    }

    handleOk() {
        this.setState({
            visible: false
        });
    }

    handleCancel() {
        this.setState({
            visible: false
        });
    }

    handleChartTypeChanged(e) {
        this.setState({chartType: e.target.value});
    }

    handleOrderChanged(e) {
        this.setState({orderByDesc: e.target.value});
    }

    constructor() {
        super();
        this.state = {
            chartType: 'Average',
            visible: false,
            orderByDesc: true,
            measuredAtFrom: null,
            measuredAtTo: null,
            limit: 50,
            codes: '',
            avgLine: 0,
            rangeLine: 0,
            sigmaLine: 0,
            sixSigmaLine: 0,
            cpLine: 1.33,
            cpkLine: 1.33,
            ppLine: 0,
            ppkLine: 0,
            displayno: 0,
            displayline: 5,
        };
    }

    shouldComponentUpdate(nextProps, nextState) {
        if (nextState.chartType != this.state.chartType || nextState.orderByDesc != this.state.orderByDesc
            || nextProps.appState.catalogTreeCurrentNode != this.props.appState.catalogTreeCurrentNode
            || !this.props.appState.catalogTreeCurrentNode) {

            return true;
        }
        return false;
    }

    componentWillUpdate(nextProps, nextState) {
        if (nextProps.paretoData == this.props.paretoData || !this.props.paretoData) {
            let {models, regions, appState} = nextProps;
            if (appState.catalogTreeCurrentNode) {
                let node = appState.catalogTreeCurrentNode.toString();
                console.log(node);
                if (node && node.split('-').length > 0 && (node.split('-')[0] == 'region' || node.split('-')[0] == 'model')) {
                    let options = {
                        limit: nextState.limit,
                        orderByDesc: nextState.orderByDesc,
                        calcModel: nextState.chartType
                    };
                    if (nextState.measuredAtFrom) {
                        options.measuredAtFrom = nextState.measuredAtFrom;
                    }

                    if (nextState.measuredAtTo) {
                        options.measuredAtTo = nextState.measuredAtTo;
                    }

                    const type = node.split('-')[0], id = node.split('-')[1];
                    if (type == 'model') {
                        options.modelId = id;
                    } else if (type == 'region') {
                        options.regionId = id;
                        let region = regions.getById(id);
                        options.modelId = region.get('modelId');
                    }
                    options.cpLine = nextState.cpLine;
                    options.cpkLine = nextState.cpkLine;
                    options.sigmaLine = nextState.sigmaLine;
                    options.sixSigmaLine = nextState.sixSigmaLine;
                    options.displayline = nextState.displayline;
                    this.props.getParetoDataRequest(options);
                }
            }
        }
    }
}

ParetoPage.contextTypes = {
    history: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: ParetoPage,
    stateProps: [
        'appState',
        'currentUser',
        'error',
        'groups',
        'lang',
        'models',
        'features',
        'regions',
        'userSettings',
        'paretoData',
    ],
    actionProps: [
        'changeAppState',
        'clearError',
        'getParetoDataRequest',
    ]
});
