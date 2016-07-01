// 系统功能树

import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Table,Button,Radio,Row,Col} from 'antd';
import SelectPointsForm from '../components/SelectPointsForm';

const RadioGroup = Radio.Group;

class ActivityTargetsFormControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            pointsVisible: false,
            pointId: ''
        };
    }

    render() {
        let {lang,targets,features,modelId} = this.props;
        let {pointsVisible} = this.state;
        let disabled = true;
        let level = "Part";
        if(!targets || !targets.length || targets[0].type == "Point"){
            level = "Point";
            disabled = false;
        }
        let columns = [{
            dataIndex: "name"
        }];
        let points = this.handleGetPointsList(targets,features);
        return (
            <div>
                <Row type="flex">
                    <Col span='12'>
                        <RadioGroup onChange={this.handleRadioChange.bind(this)} value={level}>
                            <Radio key="Part" value="Part">{lang.part}</Radio>
                            <Radio key="Point" value="Point">{lang.monitoringPoints}</Radio>
                        </RadioGroup>
                    </Col>
                    <Col span='6'>
                        <Button onClick={this.handleAddPoints.bind(this)} disabled={disabled}>{lang.add}</Button>
                        <SelectPointsForm pointsVisible={pointsVisible} partId={this.props.modelId} onSelectPoints={this.handleSelectedPoints.bind(this)} onDisplay={this.handleDisplayModal.bind(this)}/>
                    </Col>
                    <Col span='6'>
                        <Button onClick={this.handlerRemovePoint.bind(this)} disabled={disabled}>{lang.remove}</Button>
                    </Col>
                </Row>
                <Table pagination={false} size='small' scroll={{ y: 200 }} bodyStyle={{height:150}} showHeader={false} onRowClick={this.handleSelectPoint.bind(this)}
                       dataSource={points} columns={columns} locale={{emptyText:'未选取相关测点'}} style={{marginTop:"1em"}}/>
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        let oldModelId = this.props.modelId;
        let newModelId = nextProps.modelId;
        if(oldModelId != newModelId){
            let {features} =nextProps;
            if(!features){
                this.props.getModelDetailRequest({modelId:newModelId});
            }
        }

        if (this.props.targets !== nextProps.targets) {
            this.originalTargets == null;
        }
    }

    handleGetPointsList(targets,features){
        let dataSource = [];
        if(targets&&features){
            targets.forEach(item => {
                if(item.type == "Point"){
                    features.forEach(feature => {
                        let dimensions = feature.get('dimensions');
                        dimensions.forEach(dimension => {
                            let id = dimension.get('id');
                            if(item.id == id){
                                let featureName = feature.get('name');
                                if (dimension.get('code')) {
                                    featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                                }
                                let obj = {
                                    name: featureName,
                                    key: dimension.get('id')
                                };
                                dataSource.push(obj);
                            }
                        });
                    });
                }
            });
        }
        return dataSource;
    }

    handleAddPoints(){
        this.setState({
            pointsVisible: true
        });
    }

    handleDisplayModal(visible){
        this.setState({
            pointsVisible: visible
        });
    }

    handleSelectedPoints(selectedPoints){
        let {targets} = this.props;
        let pointList = [].concat(targets);
        if(!targets){
            pointList = [];
        }
        selectedPoints.forEach(item => {
            let index = this.handleGetPointsIndex(pointList,item.key);
            if(index === -1){
                let obj = {
                    type: "Point",
                    id: item.key
                };
                pointList.push(obj);
            }
        });
        if(this.props.onTargetsChange){
            this.props.onTargetsChange(pointList);
        }
    }

    handleGetPointsIndex(points,key){
        if(points&&points.length){
            let len = points.length,i = 0;
            for(i;i < len;i++ ){
                if(points[i].id == key) {
                    return i;
                }
            }
        }
        return -1;
    }

    handlerRemovePoint(){
        let {targets} = this.props;
        let {pointId} = this.state;
        let pointList = [].concat(targets);
        if(!targets){
            pointList = [];
        }
        if(pointId){
            let index = this.handleGetPointsIndex(pointList,pointId);
            if(index !== -1){
                pointList.splice(index,1);
                if(this.props.onTargetsChange){
                    this.props.onTargetsChange(pointList);
                }
            }
        }
    }

    handleSelectPoint(e){
        this.setState({
            pointId: e.key
        });
    }

    handleRadioChange(e){
        let targetsArray;
        if (e.target.value == 'Part') {
            targetsArray = [{
                type: "Part",
                id: this.props.modelId
            }];
            this.originalTargets = this.props.targets;
        } else {
            targetsArray = this.originalTargets || [];
        }

        this.props.onTargetsChange(targetsArray);
    }
}

export default reduxUtility.connectComponent({
    component: ActivityTargetsFormControl,
    stateProps: [
        'lang',
        'appState',
        'models',
        'regions',
        'features'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});
