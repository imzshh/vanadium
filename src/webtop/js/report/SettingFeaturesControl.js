/**
 * Created by benyue.liu on 2017/6/7.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Button,Icon,Modal,Table} from 'antd';
import SkeletonChartDimensionSelectModal from '../components/SkeletonChartDimensionSelectModal';

class SettingFeaturesControl extends Component {

    constructor(props){
        super(props);
        this.state = {
            modalVisible: false,
            dimensionListIndex: null,
            isAddDimension: false,
            dimensionsModalVisible: false,
            features: props.value
        }
    }

    render(){
        const {lang,params} = this.props;
        const {modalVisible,isAddDimension,dimensionsModalVisible,features,dimensionListIndex} = this.state;
        let btnTitle = lang.pointSelect;
        let selectedDimensionRow = null;
        const columns = [{
            title: lang.horizontal,
            dataIndex: 'featureX',
            width: '50%'
        },{
            title: lang.vertical,
            dataIndex: 'featureY',
            width: '50%'
        }];
        const dataSource = [];
        if(features && features.length){
            features.forEach((feature,index) => {
                if(dimensionListIndex == index){
                    selectedDimensionRow = feature;
                }
                let featureX = feature.displayX,featureY = feature.displayY;
                if(feature.useSpecifiedValueX){
                    featureX = feature.specifiedValueX;
                }else{
                    if(feature.offsetValueX){
                        featureX = parseInt(feature.offsetValueX,10) < 0 ? `${feature.displayX}${feature.offsetValueX}` : `${feature.displayX}+${feature.offsetValueX}`;
                    }
                }
                if(feature.useSpecifiedValueY){
                    featureY = feature.specifiedValueY;
                }else{
                    if(feature.offsetValueY){
                        featureY = parseInt(feature.offsetValueY,10) < 0 ? `${feature.displayY}${feature.offsetValueY}` : `${feature.displayY}+${feature.offsetValueY}`;
                    }
                }
                const dimensionObj = {
                    key: index,
                    featureX: featureX,
                    featureY: featureY
                };
                const itemObj = Object.assign({},feature,dimensionObj);
                dataSource.push(itemObj);
            });
        }
        let tableParams = {
            columns: columns,
            dataSource: []
        };
        if(dataSource && dataSource.length){
            tableParams = {
                columns: columns,
                dataSource: dataSource,
                scroll: {y:200},
                bodyStyle: {height: 200}
            };
        }
        return (
            <div>
                <Modal title={lang.monitoring} visible={modalVisible} onOk={this.handleSureDimensionSetting.bind(this)} onCancel={this.handleCloseSettingModal.bind(this)}>
                    <div>
                        <div className="v-toolbar" style={{padding: '5px 8px'}}>
                            <Button onClick={this.handleAddDimensionItem.bind(this)}>{lang.add}</Button>
                            <Button onClick={this.handleEditSelectedDimensionRow.bind(this)}>{lang.edit}</Button>
                            <Button onClick={this.handleDeleteSelectedDimensionRow.bind(this)}>{lang.delete}</Button>
                            <Button onClick={this.handleMoveUpClick.bind(this)}>{lang.moveUp}</Button>
                            <Button onClick={this.handleMoveDownClick.bind(this)}>{lang.moveDown}</Button>
                            <SkeletonChartDimensionSelectModal visible={dimensionsModalVisible} params={params} onSure={this.handleSureDimensionData.bind(this)}
                                                               feature={isAddDimension ? null : selectedDimensionRow} onShowModal={this.handleHideDimensionSelectModal.bind(this)}/>
                        </div>
                        <div>
                            <Table {...tableParams} size='middle' style={{height:240}} pagination={false}
                                   rowClassName={this.settingRowStyle.bind(this)} onRowClick={this.handleSelectDimensionRowData.bind(this)}/>
                        </div>
                    </div>
                </Modal>
                <Button style={{position: 'relative'}} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                <span className={features && features.length ? "v-report-delete-btn" : "v-hide-div"} onClick={this.handleCancelPartId.bind(this)}><Icon type="close-circle-o" /></span>
            </div>
        )
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    handleCloseSettingModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleSureDimensionSetting(){
        this.setState({
            modalVisible: false
        },() => {
            const {onChange} = this.props;
            const {features} = this.state;
            onChange && onChange(features);
        });
    }

    handleSureDimensionData(data){
        const {features,dimensionListIndex,isAddDimension} = this.state;
        let newList = [];
        if(features && features.length){
            newList = [].concat(features);
        }
        if(!isAddDimension && dimensionListIndex != null){
            newList[dimensionListIndex] = data;
        }else{
            newList.push(data);
        }
        this.setState({
            features: newList
        });
    }

    handleHideDimensionSelectModal(){
        this.setState({
            dimensionsModalVisible: false
        });
    }

    handleCancelPartId(){
        const {onChange} = this.props;
        onChange && onChange('');
    }

    handleDeleteSelectedDimensionRow(){
        const {dimensionListIndex,features} = this.state;
        if(dimensionListIndex == null){
            return;
        }
        const newList = [].concat(features);
        newList.splice(dimensionListIndex,1);
        this.setState({
            dimensionListIndex: null,
            features: newList
        });
    }

    handleMoveUpClick(){
        this.featureMoveUpOrDown('up');
    }

    handleMoveDownClick(){
        this.featureMoveUpOrDown('down');
    }

    featureMoveUpOrDown(type){
        const {features} = this.state;
        let index = this.state.dimensionListIndex;
        if(index != null && features && features.length > 1){
            let newList = [].concat(features);
            if(type == 'up' && index != null && index > 0){
                newList[index] = features[index - 1];
                newList[index - 1] = features[index];
                index--;
            }else if(type == 'down' && index < features.length - 1){
                newList[index + 1] = features[index];
                newList[index] = features[index + 1];
                index++;
            }
            this.setState({
                dimensionListIndex: index,
                features: newList
            });
        }
    }

    handleAddDimensionItem(){
        this.setState({
            isAddDimension: true,
            dimensionsModalVisible: true
        });
    }

    handleEditSelectedDimensionRow(){
        this.setState({
            isAddDimension: false,
            dimensionsModalVisible: true
        });
    }

    handleSelectDimensionRowData(row,index){
        this.setState({
            dimensionListIndex: index
        });
    }

    settingRowStyle(value){
        const {dimensionListIndex} = this.state;
        let className = '';
        if(dimensionListIndex == value.key){
            className = 'v-table-tr';
        }
        return className;
    }
}

export default reduxUtility.connectComponent({
    component: SettingFeaturesControl,
    stateProps: [
        'lang'
    ],
    actionProps: [
        'setError'
    ]
});