/**
 * Created by Administrator on 2016-7-27.
 */
import React, {Component} from 'react';
import {Row,Col,Select,Menu,Input,Button,Table,Checkbox,message,Modal} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';
const SubMenu = Menu.SubMenu;
const MenuItemGroup = Menu.ItemGroup;
const Option = Select.Option;

import LoadingControl from 'LoadingControl';
import DimensionList from './DimensionList';
import PartsTree from '../components/PartsTree';

class SelectPointsModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            selectedRows: null,
            selectedKeys: {},
            selectedIds: null,
            Visible: false,
            regionId: undefined,
            partId: props.partId,
            searchValue: '',
            isLoading: false
        }
    }

    render() {
        const { lang, visible, multiple, expandAllTree=true, parts } = this.props;
        const { searchValue, selectedKeys, partId, regionId, isLoading } = this.state;

        let part = parts && partId && parts.getById(partId);
        let regions = part && part.get('regions');
      
        const regionOptions = [];
        regions && regions.forEach(item => {
            regionOptions.push(<Option key={item.get('id')} value={item.get('id') + ''}>{item.get('name')}</Option>);
        });
       
        return(
            <Modal maskClosable={false} title={lang.pointSelect} visible={visible} onOk={this.handlerSelectPointsOk.bind(this)}
                   okText={lang.select} onCancel={this.handlerSelectPointsCancel.bind(this)}>
                <ul className='v-top-tools'>
                    <li>
                        <Button style={{width:'100%'}} onClick={this.handlerGetAllPoint.bind(this)}>{lang.allPoints}</Button>
                    </li>
                    <li>
                        <Select value={regionId ? regionId + '' : undefined} allowClear={true} style={{width:'100%'}} showSearch optionFilterProp="children" placeholder={lang.pointRegion}
                                onChange={this.handlerSelectRegion.bind(this)}>{regionOptions}</Select>
                    </li>
                    <li>
                        <Input type='text' style={{width:'100%'}} placeholder={lang.query} value={searchValue} 
                            onChange={this.handleChangeValue.bind(this)} onKeyDown={this.handleEnterDimensionQuery.bind(this)}/>
                    </li>
                </ul>

                <div className='v-select-point-content-div clearfix'>
                    <div className='v-left-part-tree'>
                        <PartsTree noShowLevel='region' defaultExpandAll={expandAllTree} partId={partId} regionId={regionId} onSelect={this.handleSelectedPartId.bind(this)}/>
                    </div>
                    {
                        isLoading ? <div className='v-right-point-table'>
                            <LoadingControl isLoading={isLoading}/>
                        </div> :
                        <div className='v-right-point-table'>
                            <DimensionList partId={partId} regionId={regionId} type={multiple ? 'checkbox' : 'radio'} searchValue={searchValue} selectedKeys={selectedKeys}
                                            onSelect={this.handleSelectDimensionIds.bind(this)}/>
                        </div>
                    }
                </div>
            </Modal>
        )
    }

    componentDidMount(){
        this.isMountedComponent = true;
        const {partId} = this.state;
        if(partId){
            const {parts,getModelDetailRequest} = this.props;
            const model = parts.getById(partId);
            const dimensions = model ? model.get('dimensions') : null;
            if (!dimensions || !dimensions.count()) {
                this.getDimensions(partId);
            }
        }
    }

    componentWillReceiveProps(nextProps){
        const {visible} = nextProps;
        if(visible != this.props.visible && visible){
            this.setState({
                selectedKeys: {}
            });
        }
    }

    componentDidUpdate(nextProps,nextState){
        const {partId} = this.state;
        if(partId != nextState.partId && partId){
            const {parts,getModelDetailRequest} = this.props;
            const model = parts.getById(partId);
            const dimensions = model ? model.get('dimensions') : null;
            if (!dimensions || !dimensions.count()) {
                this.getDimensions(partId);
            }
        }
    }

    componentWillUnmount(){
        this.isMountedComponent = false;
    }

    handleEnterDimensionQuery(e){
        if(e.keyCode == 13){
            const { parts } = this.props;
            const { partId } = this.state;
            let searchValue = e.target.value;
            searchValue = searchValue && searchValue.toUpperCase();
            if(searchValue){
                const part = parts && partId && parts.getById(partId);
                const dimensions = part && part.get('dimensions');
                const dimension = dimensions && dimensions.find(item => {
                    const code = item.get('code') && item.get('code').toUpperCase();
                    if(code && code.indexOf(searchValue) > -1){
                        return true;
                    }
                });
                if(dimension){
                    const dimensionId = dimension.get('id');
                    const { onSelect } = this.props;
                    onSelect && onSelect([dimensionId],[{id:dimensionId,code: dimension.get('code')}]);
                }
            }
        }
    }

    handleSelectedPartId(key){
        if(key && key.length){
            let part = key[0].split('_');
            if(part[0] == 'part'){
                this.setState({
                    partId: part[1],
                    regionId: undefined
                });
            }
            if(part[0] == 'region'){
                this.setState({
                    partId: undefined,
                    regionId: part[1]
                });
            }
        }else{
            this.setState({
                partId: undefined,
                regionId: undefined
            });
        }
    }

    handleSelectDimensionIds(keys,ids,rows){
        this.setState({
            selectedKeys: keys,
            selectedIds: ids,
            selectedRows: rows
        });
    }

    handleChangeValue(e){
        this.setState({
            searchValue: e.target.value
        });
    }

    handlerGetAllPoint(){
        this.setState({
            regionId: undefined
        });
    }

    handlerSelectRegion(key){
        this.setState({
            regionId: key
        });
    }

    handlerSelectPointsOk(){
        const { onSelect } = this.props;
        const { selectedIds, selectedRows } = this.state;
        onSelect && onSelect(selectedIds,selectedRows);   
    }

    handlerSelectPointsCancel(){
        const {onCancel} = this.props;
        onCancel && onCancel();
    }

    getDimensions(partId){
        const { getModelDetailRequest } = this.props;
        this.setState({
            isLoading: true
        },() => {
            getModelDetailRequest({modelId:partId},() => {
                if(this.isMountedComponent){
                    this.setState({
                        isLoading: false
                    });
                }
            });
        });
    }
}
export default reduxUtility.connectComponent({
    component: SelectPointsModal,
    stateProps: [
        'lang',
        'appState',
        'dimensions',
        'parts',
        'regions'
    ],
    actionProps: [
        'getModelDetailRequest'
    ]
});