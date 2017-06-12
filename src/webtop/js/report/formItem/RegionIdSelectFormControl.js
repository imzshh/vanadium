/**
 * Created by benyue.liu on 2017/6/11.
 */
import React, {Component} from 'react';
import * as reduxUtility from '../../utilities/reduxUtility';
import * as webtopUtility from '../../utilities/webtopUtility';
import {Button,Icon,Modal,Tree} from 'antd';

const TreeNode = Tree.TreeNode;

class RegionIdSelectFormControl extends Component {

    constructor(props){
        super(props);
        const {value} = props;
        this.state = {
            modalVisible: false,
            regionId: value || ''
        }
    }

    render(){
        const {lang,value,appState,parts,disabled} = this.props;
        const {modalVisible,regionId} = this.state;
        let btnTitle = this.parseRegion() || lang.selectRegion;
        let selectedKey = '';
        if(regionId){
            selectedKey = 'region_' + regionId;
        }
        const nodes = [];
        if(parts){
            parts.forEach(part => {
                if(webtopUtility.hasPartPermission(appState,part)){
                    const partKey = 'part'+ '_'+ part.get('id');
                    const regions = part.get('regions');
                    let partTree = <TreeNode key={partKey} title={part.get('name')}/>;
                    const regionTrees = [];
                    regions.forEach(region => {
                        regionTrees.push(<TreeNode key={'region_'+region.get('id')} title={region.get('code') || region.get('name')}/>);
                    });
                    if(regionTrees.length){
                        partTree = <TreeNode key={partKey} title={part.get('name')}>
                            {regionTrees}
                        </TreeNode>;
                    }
                    nodes.push(partTree);
                }
            });
        }
        return (
            <div className="v-display-inline">
                <Modal maskClosable={false} title={lang.selectRegion} visible={modalVisible}
                       onCancel={this.handleHideModal.bind(this)} onOk={this.handleSureSelectedRegion.bind(this)}>
                    <Tree defaultExpandAll onSelect={this.handleSelectedRegionId.bind(this)} selectedKeys={[selectedKey]}>
                        {nodes}
                    </Tree>
                </Modal>
                <Button style={{position: 'relative'}} disabled={disabled || false} onClick={this.handleShowModalClick.bind(this)}>
                    {btnTitle}
                </Button>
                <span className={value ? "v-report-delete-btn" : "v-hide-div"} onClick={this.handleCancelRegionId.bind(this)}><Icon type="close-circle-o" /></span>
            </div>
        )
    }

    shouldComponentUpdate(nextProps,nextState){
        const {value,parts,disabled} = this.props;
        const {modalVisible} = this.state;
        return nextProps.value != value || nextProps.disabled != disabled ||
            nextProps.parts != parts || nextState.modalVisible != modalVisible;
    }

    componentDidMount(){
        const {listPartsRequest,parts} = this.props;
        this.isMountedFlag = true;
        if(!parts || !parts.count()){
            listPartsRequest && listPartsRequest();
        }
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    parseRegion(){
        const {parts,value} = this.props;
        if(!value){
            return null;
        }
        let regionName = '';
        parts && parts.forEach(part => {
            const regions = part.get('regions');
            regions && regions.forEach(region => {
                if(value == region.get('id')){
                    regionName = region.get('code') || region.get('name');
                }
            });
        });
        return regionName;
    }

    handleHideModal(){
        this.setState({
            modalVisible: false
        });
    }

    handleShowModalClick(){
        this.setState({
            modalVisible: true
        });
    }

    handleSureSelectedRegion(){
        const {onChange} = this.props;
        const {regionId} = this.state;
        this.setState({
            modalVisible: false
        },() => {
            onChange && onChange(regionId);
        });
    }

    handleSelectedRegionId(key){
        let value = '';
        if(key[0]){
            const keys = key[0].split('_');
            if(keys[0] == 'region'){
                value = keys[1] ? parseInt(keys[1],10) : keys[1];
            }
        }
        this.setState({
            regionId: value
        });
    }

    handleCancelRegionId(){
        const {onChange} = this.props;
        onChange && onChange('');
    }
}

export default reduxUtility.connectComponent({
    component: RegionIdSelectFormControl,
    stateProps: [
        'lang',
        'parts',
        'appState',
        'partGroups'
    ],
    actionProps: [
        'setError',
        'listPartsRequest'
    ]
});