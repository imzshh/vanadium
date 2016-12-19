/**
 * Created by idas on 2016/8/1.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import * as fixtureApi from "../apis/fixtureApi";
import {message,Modal} from "antd";
import ThreeLevelNav from '../components/ThreeLevelNav';
import MenuTreeEditBox from '../components/MenuTreeEditBox';
import SettingFixtureNameModal from '../components/SettingFixtureNameModal';

function getNavData(url,lang){
    return [{
        name: 'calibrations',
        url: url + 'calibrations',
        label: lang.calibrationRecord
    },{
        name: 'adjustments',
        url: url + 'adjustments',
        label: lang.adjustmentRecord
    },{
        name: 'relatedDimensions',
        url: url + 'relatedDimensions',
        label: lang.relatedDimension
    },{
        name: 'relatedParts',
        url: url + 'relatedParts',
        label: lang.relatedPart
    }];
}

class FixturesPage extends Component {

    constructor(props){
        super(props);
        this.state = {
            fixtureModalVisible: false,
            isAddFixtureFlag: false,
            fixtures: null,
            fixture: null
        }
    }

    render(){
        const {routes,lang,params} = this.props;
        const {fixtures,fixtureModalVisible,fixture,isAddFixtureFlag} = this.state;
        const {stationId,fixtureId} = params;
        let url = this.getUrl();
        const data = getNavData(url,lang);
        let fixtureHtml = <div className="v-no-data-prompt">{lang.noData}</div>;
        if(fixtureId){
            fixtureHtml = <div>
                {this.props.children}
            </div>;
        }
        let fixtureObj = null;
        if(!isAddFixtureFlag){
            fixtureObj = fixture;
            if(!fixture && stationId && fixtures){
                fixtures.forEach(item => {
                    if(item.id == fixtureId){
                        fixtureObj = item;
                    }
                });
            }
        }
        return(
            <div className="v-show-left-menu">
                {
                    stationId ?
                        <div className="v-page-content">
                            {
                                fixtureId ?
                                    <ThreeLevelNav data={data} routes={routes} context={this.context} params={fixtureId}></ThreeLevelNav> : ''
                            }
                            <div className="v-chart-page">
                                <div className="v-fixtureId-menu">
                                    <MenuTreeEditBox reports={fixtures} reportId={fixtureId} title={lang.fixture}
                                                     onAdd={this.handleAddFixture.bind(this)}
                                                     onEdit={this.handleEditFixture.bind(this)}
                                                     onDelete={this.handleDeleteFixture.bind(this)}
                                                     onSelect={this.handleFixtureIdChange.bind(this)}/>
                                    <SettingFixtureNameModal stationId={stationId} visible={fixtureModalVisible} data={fixtureObj}
                                                             onShowModal={this.handleHideFixtureModal.bind(this)}
                                                             onChange={this.handleGetFixture.bind(this)} />
                                </div>
                                {fixtureHtml}
                            </div>
                        </div> : ''
                }
            </div>
        )
    }

    componentWillMount(){
        this.getFixturesListRequest();
    }

    componentDidMount(){
        this.isMountedFlag = true;
    }

    componentWillUnmount(){
        this.isMountedFlag = false;
    }

    componentDidUpdate(nextProps){
        const {stationId} = this.props.params;
        if(stationId != nextProps.params.stationId && stationId){
            this.getFixturesListRequest();
        }
    }

    handleHideFixtureModal(visible){
        this.setState({
            fixtureModalVisible: visible
        });
    }

    handleAddFixture(){
        this.setState({
            fixtureModalVisible: true,
            isAddFixtureFlag: true
        });
    }

    handleEditFixture(){
        const {lang} = this.props;
        const {fixture} = this.state;
        if(fixture){
            this.setState({
                fixtureModalVisible: true,
                isAddFixtureFlag: false
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }

    handleDeleteFixture(){
        const {lang} = this.props;
        const {fixtureId} = this.props.params;
        Modal.confirm({
            title: lang.sureDeleteCurrentFixture,
            onOk: () => {
                this.deleteFixtureRequest(fixtureId);
            },
            onCancel() {},
        });
    }

    handleFixtureIdChange(obj){
        const {fixtures} = this.state;
        let fixture = null;
        if(fixtures){
            fixtures.forEach(item => {
                if(obj.key == item.id){
                    fixture = item;
                }
            });
        }
        this.setState({
            fixture: fixture
        },() => {
            const {routes} = this.props;
            const {shopId,stationId} = this.props.params;
            let url = `/shops/${shopId}/stations/${stationId}/fixtures/${obj.key}`;
            if(routes.length > 3){
                url = url + `/${routes[3].path}`;
            }
            this.context.router.push(url);
        });
    }

    handleGetFixture(obj){
        const {isAddFixtureFlag} = this.state;
        if(obj){
            let fixture = {
                name: obj.fixtureCode,
                id: obj.id
            };
            if(isAddFixtureFlag){
                this.createFixtureRequest(fixture);
            }else{
                this.editFixtureRequest(fixture);
            }
        }
    }

    getUrl(){
        const {shopId,stationId,fixtureId} = this.props.params;
        let url = `/shops/${shopId}/stations/`;
        if(stationId){
            url = url + `${stationId}/fixtures/`;
            if(fixtureId){
                url = url +  `${fixtureId}/`;
            }
        }
        return url;
    }

    getFixturesListRequest(){
        const {setError} = this.props;
        const {stationId} = this.props.params;
        if(stationId){
            fixtureApi.listFixtures(stationId).then(({request,body}) => {
                if(this.isMountedFlag){
                    this.setState({
                        fixtures: body.fixtures
                    });
                }
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            })
        }
    }

    createFixtureRequest(fixture){
        const {lang,setError} = this.props;
        if(fixture){
            const {stationId} = this.props.params;
            const options = {
                fixture: {
                    stationId : parseInt(stationId,10),
                    name: fixture.name,
                }
            };
            fixtureApi.createFixture(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.addSuccessfully);
                }
            }).then(() => {
                this.getFixturesListRequest();
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            });
        }
    }

    editFixtureRequest(fixture){
        const {lang,setError} = this.props;
        if(fixture){
            const {stationId} = this.props.params;
            const options = {
                fixtureId: fixture.id,
                fixture: {
                    id: fixture.id ? parseInt(fixture.id,10) : fixture.id,
                    stationId : parseInt(stationId,10),
                    name: fixture.name,
                }
            };
            fixtureApi.editFixture(options).then(({request,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.editSuccessfully);
                }
            }).then(() => {
                this.getFixturesListRequest();
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }

    deleteFixtureRequest(fixtureId){
        const {lang,setError} = this.props;
        if(fixtureId){
            fixtureApi.deleteFixture(fixtureId).then(({request,body}) => {
                if(this.isMountedFlag){
                    message.success(lang.deletedSuccessfully);
                }
            }).then(() => {
                this.getFixturesListRequest();
            }).catch(err => {
                if(this.isMountedFlag){
                    setError(err);
                }
            });
        }else{
            message.error(lang.noSelectedFixture);
        }
    }
}

FixturesPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: FixturesPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
        "setError"
    ]
});