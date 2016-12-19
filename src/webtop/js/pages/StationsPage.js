/**
 * Created by Administrator on 2016-7-25.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import {Card,Tree,Icon,Modal,message} from 'antd';
import * as stationApi from "../apis/stationApi";

import FixtureNav from '../components/FixtureNav';
import MenuTreeEditBox from '../components/MenuTreeEditBox';
import EditStationModal from '../components/EditStationModal';

class StationsPage extends Component {

    constructor(props){
        super(props);
        this.fixtureNodeId = null;
        this.state = {
            stationModalVisible: false,
            isAddStationFlag: false,
            stationObj: null
        };
    }

    render(){
        const {params,routes,stationGroups,lang} = this.props;
        const {stationModalVisible,stationObj,isAddStationFlag} = this.state;
        if (!stationGroups || !stationGroups.count()) {
            return null;
        }
        const {stationId} = params;
        const stations = this.trimStationsList();
        let station = null;
        if(!isAddStationFlag){
            station = stationObj;
            if(!stationObj && stationId && stations){
                stations.forEach(item => {
                    if(item.id == stationId){
                        station = item;
                    }
                });
            }
        }
        return (
            <div>
                <FixtureNav urlParams={params} context={this.context} routes={routes} showFixtureCascader={true}/>
                <div className="v-fixture-show-tree">
                    <div className='v-station-page-left-tree'>
                        <MenuTreeEditBox title={lang.station} reports={stations} reportId={stationId}
                                         onAdd={this.handleAddStation.bind(this)}
                                         onEdit={this.handleEditStation.bind(this)}
                                         onDelete={this.handleDeleteStation.bind(this)}
                                         onSelect={this.handleStationIdChange.bind(this)}/>
                        <EditStationModal data={station} visible={stationModalVisible} onSure={this.handleSureStationSet.bind(this)}
                                          onHide={this.handleHideStationModal.bind(this)}/>
                    </div>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {stationGroups, listStationsRequest} = this.props;
        if (!stationGroups || !stationGroups.count()) {
            listStationsRequest();
        }
        this.initStationsPageRoute();
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentDidUpdate(nextProps){
        const {listStationsRequest,params} = this.props;
        if(params.shopId != nextProps.params.shopId && params.shopId){
            listStationsRequest();
        }
    }

    initStationsPageRoute(){
        const {shopId,stationId,fixtureId,stationReportId} = this.props.params;
        const {routes} = this.props;
        if(routes){
            let url = `/shops/${shopId}/stations`;
            if(routes.length == 2){
                if(stationId){
                    url = url + `/${stationId}`;
                }
            }else if(routes.length == 3){
                let threeRoutePath = routes[2].path;
                if(threeRoutePath.indexOf('stationFixturesReport') != -1){
                    url = url + `/${stationId}/stationFixturesReport`;
                    if(stationReportId){
                        url = url + `/${stationReportId}`;
                    }
                }else if(threeRoutePath.indexOf('fixtures') != -1){
                    url = url + `/${stationId}/fixtures`;
                    if(fixtureId){
                        url = url + `/${fixtureId}`;
                    }
                }
            }else if(routes.length == 4){
                let threeRoutePath2 = routes[2].path;
                if(threeRoutePath2.indexOf('fixtures') != -1){
                    url = url + `/${stationId}/fixtures/${fixtureId}/${routes[3].path}`;
                }else if(threeRoutePath2.indexOf('stationFixturesReport') != -1){
                    let fourRoutePath = routes[3].path;
                    if(fourRoutePath.indexOf('edit') != -1){
                        url = url + `/${stationId}/stationFixturesReport/${stationReportId}/edit`;
                    }else if(fourRoutePath == 'new'){
                        url = url + `/${stationId}/stationFixturesReport/new`;
                    }else{
                        url = url + `/${stationId}/stationFixturesReport/${stationReportId}`;
                    }
                }
            }
            this.context.router.push(url);
        }
    }

    handleStationIdChange(obj){
        const stations = this.trimStationsList();
        let stationObj = null;
        if(stations){
            stations.forEach(item => {
                if(item.id == obj.key){
                    stationObj = item;
                }
            });
        }
        this.setState({
            stationObj: stationObj
        },() => {
            if(obj && obj.key){
                this.changeStationIdInLocationUrl(obj.key);
            }
        });
    }

    handleSureStationSet(station){
        const {isAddStationFlag} = this.state;
        if(station){
            if(isAddStationFlag){
                this.createStationRequest(station);
            }else{
                this.editStationRequest(station);
            }
        }
    }

    handleAddStation(){
        this.setState({
            stationModalVisible: true,
            isAddStationFlag: true
        });
    }

    handleEditStation(){
        this.setState({
            stationModalVisible: true,
            isAddStationFlag: false
        });
    }

    handleDeleteStation(){
        const {lang} = this.props;
        const {stationId} = this.props.params;
        Modal.confirm({
            title: lang.sureDeleteCurrentStation,
            onOk: () => {
                this.deleteStationRequest(stationId);
             },
            onCancel() {},
        });
    }

    handleHideStationModal(){
        this.setState({
            stationModalVisible: false
        });
    }

    changeStationIdInLocationUrl(id){
        let {shopId,stationId} = this.props.params;
        if(stationId == id){
            return;
        }
        let {routes} = this.props;
        let url = `/shops/${shopId}/stations/${id}`;
        if(routes.length == 2){
            url = url + `/stationFixturesReport`;
        }else if(routes.length > 2){
            if(routes[2].path.indexOf('fixtures') != -1){
                url = url + `/fixtures`;
            }else if(routes[2].path.indexOf('stationFixturesReport') != -1){
                url = url + `/stationFixturesReport`;
            }
        }
        this.context.router.push(url);
    }

    trimStationsList(){
        const {stationGroups} = this.props;
        const {shopId} = this.props.params;
        const stations = [];
        function getStations(groups) {
            if(!groups){
                return null;
            }
            groups.forEach(item => {
                const subGroups = item.get('subGroups');
                const type = item.get('type');
                const id = item.get('id');
                if(id == shopId && type == "shop"){
                    subGroups.forEach(subItem => {
                        stations.push({
                            name: subItem.get('name'),
                            id: subItem.get('id')
                        });
                    });
                }
                if(subGroups){
                    getStations(subGroups);
                }
            });
        }
        getStations(stationGroups);
        return stations;
    }

    createStationRequest(stationObj){
        const {lang,setError,listStationsRequest} = this.props;
        if(stationObj){
            const {shopId} = this.props.params;
            const options = {
                shopId: shopId,
                station:{
                    name : stationObj.name
                }
            };
            stationApi.createProductStation(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.addSuccessfully);
                }
            }).then(() => {
                listStationsRequest();
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            })
        }
    }

    editStationRequest(stationObj){
        const {lang,setError,listStationsRequest} = this.props;
        if(stationObj && stationObj.id){
            const options = {
                stationId: stationObj.id,
                station:{
                    id: stationObj.id,
                    name : stationObj.name
                }
            };
            stationApi.editProductStation(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.editSuccessfully);
                }
            }).then(() => {
                listStationsRequest();
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            })
        }else{
            message.error(lang.noSelectedStation);
        }
    }

    deleteStationRequest(stationId){
        const {lang,setError,listStationsRequest} = this.props;
        if(stationId){
            stationApi.deleteProductStation(stationId).then(({request,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.deletedSuccessfully);
                }
            }).then(() => {
                listStationsRequest();
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            })
        }else{
            message.error(lang.noSelectedStation);
        }
    }
}


StationsPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: StationsPage,
    stateProps: [
        'lang',
        'stationGroups'
    ],
    actionProps: [
        "setError",
        'listStationsRequest'
    ]
});